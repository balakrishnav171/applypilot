"""LinkedIn Easy Apply automation using Playwright."""
import asyncio
import json
import time
from typing import Optional
from playwright.async_api import async_playwright, Page, Browser, BrowserContext

LINKEDIN_URL = "https://www.linkedin.com"


class LinkedInSession:
    def __init__(self):
        self._playwright = None
        self._browser: Optional[Browser] = None
        self._context: Optional[BrowserContext] = None
        self._page: Optional[Page] = None
        self._logged_in = False

    async def start(self, headless: bool = False):
        self._playwright = await async_playwright().start()
        self._browser = await self._playwright.chromium.launch(
            headless=headless,
            args=["--no-sandbox", "--disable-blink-features=AutomationControlled"],
        )
        self._context = await self._browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            ),
            viewport={"width": 1280, "height": 800},
        )
        # Mask webdriver
        await self._context.add_init_script(
            "Object.defineProperty(navigator, 'webdriver', {get: () => undefined})"
        )
        self._page = await self._context.new_page()

    async def close(self):
        if self._browser:
            await self._browser.close()
        if self._playwright:
            await self._playwright.stop()

    async def login(self, email: str, password: str) -> dict:
        if not self._page:
            await self.start(headless=True)
        page = self._page
        await page.goto(f"{LINKEDIN_URL}/login", wait_until="domcontentloaded")
        await page.wait_for_selector("#username", timeout=10000)
        await page.fill("#username", email)
        await page.fill("#password", password)
        await page.click('[type="submit"]')
        try:
            await page.wait_for_url("**/feed/**", timeout=15000)
            self._logged_in = True
            return {"success": True, "message": "Logged in to LinkedIn successfully"}
        except Exception:
            title = await page.title()
            if "checkpoint" in page.url or "challenge" in page.url:
                return {
                    "success": False,
                    "message": "LinkedIn requires verification. Please log in manually once and retry.",
                }
            return {"success": False, "message": f"Login failed. Page title: {title}"}

    async def search_easy_apply_jobs(
        self,
        keywords: str,
        location: str = "United States",
        remote: bool = True,
        limit: int = 20,
    ) -> list[dict]:
        if not self._logged_in or not self._page:
            return []
        page = self._page

        f_AL = "f_AL=true"  # Easy Apply filter
        f_WT = "f_WT=2" if remote else ""  # Remote filter
        location_enc = location.replace(" ", "%20")
        keywords_enc = keywords.replace(" ", "%20")

        params = f"keywords={keywords_enc}&location={location_enc}&{f_AL}"
        if remote:
            params += f"&{f_WT}"

        url = f"{LINKEDIN_URL}/jobs/search/?{params}"
        await page.goto(url, wait_until="domcontentloaded")
        await page.wait_for_timeout(2000)

        jobs = []
        try:
            # scroll to load more
            for _ in range(3):
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                await page.wait_for_timeout(1500)

            job_cards = await page.query_selector_all(".job-card-container, .jobs-search-results__list-item")
            for card in job_cards[:limit]:
                try:
                    title_el = await card.query_selector(".job-card-list__title, .jobs-unified-top-card__job-title")
                    company_el = await card.query_selector(".job-card-container__primary-description, .job-card-list__company-name")
                    location_el = await card.query_selector(".job-card-container__metadata-item, .job-card-list__footer-wrapper")
                    link_el = await card.query_selector("a.job-card-list__title--link, a[data-tracking-control-name]")

                    title = (await title_el.inner_text()).strip() if title_el else "Unknown"
                    company = (await company_el.inner_text()).strip() if company_el else "Unknown"
                    loc = (await location_el.inner_text()).strip() if location_el else ""
                    href = await link_el.get_attribute("href") if link_el else ""
                    job_id = ""
                    if href and "/jobs/view/" in href:
                        job_id = href.split("/jobs/view/")[1].split("/")[0].split("?")[0]
                    elif href and "currentJobId=" in href:
                        job_id = href.split("currentJobId=")[1].split("&")[0]

                    jobs.append({
                        "job_id": job_id,
                        "title": title,
                        "company": company,
                        "location": loc,
                        "easy_apply": True,
                        "url": f"{LINKEDIN_URL}/jobs/view/{job_id}/" if job_id else href,
                    })
                except Exception:
                    continue
        except Exception as e:
            pass

        # Deduplicate by job_id
        seen = set()
        unique = []
        for j in jobs:
            key = j["job_id"] or j["title"]
            if key not in seen:
                seen.add(key)
                unique.append(j)
        return unique

    async def get_job_description(self, job_id: str) -> dict:
        if not self._logged_in or not self._page:
            return {"error": "Not logged in"}
        page = self._page
        url = f"{LINKEDIN_URL}/jobs/view/{job_id}/"
        await page.goto(url, wait_until="domcontentloaded")
        await page.wait_for_timeout(2000)

        try:
            # Expand description
            see_more = await page.query_selector(".jobs-description__footer-button")
            if see_more:
                await see_more.click()
                await page.wait_for_timeout(500)

            title_el = await page.query_selector(".jobs-unified-top-card__job-title, h1.t-24")
            company_el = await page.query_selector(".jobs-unified-top-card__company-name, .job-details-jobs-unified-top-card__company-name")
            location_el = await page.query_selector(".jobs-unified-top-card__bullet, .job-details-jobs-unified-top-card__primary-description-without-tagline")
            desc_el = await page.query_selector(".jobs-description__content, .job-details-jobs-unified-top-card__container--two-pane")
            salary_el = await page.query_selector(".jobs-unified-top-card__job-insight--highlight, .compensation-and-workplace-type")
            easy_apply_el = await page.query_selector(".jobs-apply-button--top-card")

            title = (await title_el.inner_text()).strip() if title_el else ""
            company = (await company_el.inner_text()).strip() if company_el else ""
            location = (await location_el.inner_text()).strip() if location_el else ""
            description = (await desc_el.inner_text()).strip() if desc_el else ""
            salary = (await salary_el.inner_text()).strip() if salary_el else ""
            easy_apply_text = (await easy_apply_el.inner_text()).strip() if easy_apply_el else ""
            is_easy_apply = "easy apply" in easy_apply_text.lower()

            return {
                "job_id": job_id,
                "title": title,
                "company": company,
                "location": location,
                "description": description,
                "salary": salary,
                "easy_apply": is_easy_apply,
                "url": url,
            }
        except Exception as e:
            return {"error": str(e), "job_id": job_id}

    async def easy_apply(
        self,
        job_id: str,
        resume_path: Optional[str] = None,
        phone: str = "",
        extra_answers: dict | None = None,
    ) -> dict:
        """Attempt LinkedIn Easy Apply for a given job ID."""
        if not self._logged_in or not self._page:
            return {"success": False, "error": "Not logged in"}

        page = self._page
        url = f"{LINKEDIN_URL}/jobs/view/{job_id}/"
        await page.goto(url, wait_until="domcontentloaded")
        await page.wait_for_timeout(2000)

        # Click Easy Apply button
        try:
            easy_apply_btn = await page.query_selector(".jobs-apply-button--top-card button, button[aria-label*='Easy Apply']")
            if not easy_apply_btn:
                return {"success": False, "error": "No Easy Apply button found — job may require external application"}
            await easy_apply_btn.click()
            await page.wait_for_timeout(2000)
        except Exception as e:
            return {"success": False, "error": f"Could not click Easy Apply: {e}"}

        # Handle modal steps
        steps_completed = 0
        max_steps = 10
        last_error = ""

        while steps_completed < max_steps:
            await page.wait_for_timeout(1500)

            # Check if application submitted
            success_el = await page.query_selector(".artdeco-modal__content .t-24, [data-test-modal-id='easy-apply-success-modal']")
            if success_el:
                text = await success_el.inner_text()
                if "application submitted" in text.lower() or "applied" in text.lower():
                    return {"success": True, "message": "Application submitted!", "steps": steps_completed}

            # Upload resume if file input exists and resume_path provided
            if resume_path:
                upload_input = await page.query_selector("input[type='file']")
                if upload_input:
                    try:
                        await upload_input.set_input_files(resume_path)
                        await page.wait_for_timeout(1000)
                    except Exception:
                        pass

            # Fill phone number if field exists
            if phone:
                phone_input = await page.query_selector("input[id*='phoneNumber'], input[name*='phone']")
                if phone_input:
                    current_val = await phone_input.input_value()
                    if not current_val:
                        await phone_input.fill(phone)

            # Fill text inputs that are empty with smart defaults
            if extra_answers:
                for label_text, answer in extra_answers.items():
                    try:
                        label = await page.query_selector(f"label:has-text('{label_text}')")
                        if label:
                            input_id = await label.get_attribute("for")
                            if input_id:
                                inp = await page.query_selector(f"#{input_id}")
                                if inp:
                                    tag = await inp.evaluate("el => el.tagName.toLowerCase()")
                                    if tag == "input":
                                        val = await inp.input_value()
                                        if not val:
                                            await inp.fill(str(answer))
                                    elif tag == "select":
                                        await inp.select_option(label=str(answer))
                    except Exception:
                        pass

            # Handle yes/no radio buttons (default to "Yes" for most questions)
            radio_buttons = await page.query_selector_all("input[type='radio'][value='Yes'], input[type='radio'][value='yes']")
            for radio in radio_buttons:
                try:
                    is_checked = await radio.is_checked()
                    if not is_checked:
                        await radio.check()
                except Exception:
                    pass

            # Handle required select dropdowns — pick first non-empty option
            selects = await page.query_selector_all("select[required], select.fb-dash-form-element__error-field")
            for sel in selects:
                try:
                    val = await sel.input_value()
                    if not val or val == "Select an option":
                        options = await sel.query_selector_all("option")
                        for opt in options:
                            opt_val = await opt.get_attribute("value")
                            if opt_val and opt_val.strip():
                                await sel.select_option(value=opt_val)
                                break
                except Exception:
                    pass

            # Try "Next" or "Review" or "Submit application"
            next_btn = await page.query_selector(
                "button[aria-label='Continue to next step'], "
                "button[aria-label='Review your application'], "
                "button[data-easy-apply-next-button]"
            )
            submit_btn = await page.query_selector(
                "button[aria-label='Submit application'], "
                "button[data-easy-apply-submit-button]"
            )

            if submit_btn:
                await submit_btn.click()
                await page.wait_for_timeout(2000)
                # Confirm submission
                success_el2 = await page.query_selector(".artdeco-modal__content .t-24, [data-test-modal-id='easy-apply-success-modal']")
                if success_el2:
                    return {"success": True, "message": "Application submitted!", "steps": steps_completed + 1}
                return {"success": True, "message": "Submit clicked — check LinkedIn to confirm", "steps": steps_completed + 1}
            elif next_btn:
                await next_btn.click()
                steps_completed += 1
            else:
                # Try generic "Next" button
                generic_next = await page.query_selector("button.artdeco-button--primary:visible")
                if generic_next:
                    btn_text = await generic_next.inner_text()
                    if any(w in btn_text.lower() for w in ["next", "continue", "review", "submit"]):
                        await generic_next.click()
                        steps_completed += 1
                    else:
                        last_error = f"Unexpected button: {btn_text}"
                        break
                else:
                    last_error = "No next/submit button found"
                    break

        return {
            "success": False,
            "error": last_error or "Could not complete application flow",
            "steps_completed": steps_completed,
        }


# Module-level singleton (lazy)
_session: Optional[LinkedInSession] = None


async def get_session() -> LinkedInSession:
    global _session
    if _session is None:
        _session = LinkedInSession()
        await _session.start(headless=True)
    return _session


async def reset_session():
    global _session
    if _session:
        await _session.close()
    _session = None

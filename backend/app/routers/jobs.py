from fastapi import APIRouter

router = APIRouter(prefix="/api/jobs", tags=["jobs"])

# Curated job feed — realistic listings so the Dashboard has something to apply to.
# In production this would be replaced with a real ATS/job-board integration.
_JOBS = [
    {
        "id": "stripe-sre-k8s",
        "company": "Stripe",
        "role": "Senior Site Reliability Engineer — Kubernetes Platform",
        "location": "Remote (US)",
        "salary": "$210k – $280k",
        "tags": ["Kubernetes", "EKS", "Python", "Terraform", "On-call"],
        "posted_days_ago": 2,
        "job_url": "https://stripe.com/jobs/listing/senior-sre",
        "job_description": (
            "Stripe is hiring a Senior SRE to own the reliability of our Kubernetes platform "
            "running thousands of microservices on AWS EKS. You will design and implement "
            "agentic AI-driven remediation pipelines, build FastAPI automation services, own "
            "Terraform modules for multi-region infrastructure, and drive incident response. "
            "Requirements: 8+ years SRE experience, deep Kubernetes expertise (CKA preferred), "
            "Python production automation, LangChain or similar agent frameworks, Terraform, "
            "CI/CD (GitHub Actions / Jenkins), Datadog/Prometheus observability, and on-call "
            "experience. Bonus: OpenShift, BigPanda, ServiceNow integrations, HIPAA/SOX "
            "compliance work."
        ),
    },
    {
        "id": "cloudflare-platform",
        "company": "Cloudflare",
        "role": "Staff Platform Engineer — Developer Experience",
        "location": "Remote (US)",
        "salary": "$225k – $295k",
        "tags": ["Go", "Kubernetes", "Workers", "Platform", "DX"],
        "posted_days_ago": 1,
        "job_url": "https://www.cloudflare.com/careers/",
        "job_description": (
            "Join Cloudflare's Platform org building the internal developer platform that "
            "powers our 3,000+ engineers. You'll design golden paths for service scaffolding, "
            "CI/CD, progressive deployment, and observability across Kubernetes and Workers. "
            "Requirements: 10+ years engineering, strong Go and Python, deep Kubernetes "
            "experience, IaC (Terraform), CI/CD pipelines, experience owning internal "
            "developer tooling. Bonus: OPA/Rego policy, SPIFFE/SPIRE, service mesh (Istio, "
            "Linkerd), building backstage plugins."
        ),
    },
    {
        "id": "datadog-aiops",
        "company": "Datadog",
        "role": "Senior Software Engineer — AIOps & Agents",
        "location": "New York, NY / Remote",
        "salary": "$195k – $255k",
        "tags": ["Python", "LLM", "LangChain", "FastAPI", "Kafka"],
        "posted_days_ago": 4,
        "job_url": "https://careers.datadoghq.com/",
        "job_description": (
            "Datadog is building AI-powered incident response tooling that correlates alerts, "
            "triages severity, and proposes remediation. You'll extend our agent orchestration "
            "layer (LangChain + in-house tooling), design Python services that stream telemetry "
            "through Kafka, and integrate with customer Kubernetes clusters. Requirements: 6+ "
            "years backend engineering, production Python, experience building with LLMs / "
            "LangChain / function calling, distributed systems, Kafka or similar streaming. "
            "Bonus: BigPanda, ServiceNow, PagerDuty, Prometheus, Kubernetes operators."
        ),
    },
    {
        "id": "openai-infra",
        "company": "OpenAI",
        "role": "Infrastructure Engineer — Inference Platform",
        "location": "San Francisco, CA",
        "salary": "$260k – $385k + equity",
        "tags": ["Kubernetes", "GPU", "Python", "Rust", "CUDA"],
        "posted_days_ago": 3,
        "job_url": "https://openai.com/careers",
        "job_description": (
            "Join OpenAI's Inference Platform team running the largest GPU fleet in the world. "
            "You'll optimize model serving on Kubernetes, build autoscaling for GPU workloads, "
            "design multi-region failover, and tune CUDA kernels for throughput. Requirements: "
            "8+ years infra engineering, strong Python + one of Rust/Go/C++, deep Kubernetes "
            "expertise, experience running GPU workloads at scale, Terraform, observability "
            "(Prometheus/Grafana). Bonus: NCCL, Triton, vLLM, TensorRT, Ray, SLURM."
        ),
    },
    {
        "id": "anthropic-platform",
        "company": "Anthropic",
        "role": "Platform / Reliability Engineer — Claude API",
        "location": "San Francisco, CA / Remote",
        "salary": "$240k – $340k + equity",
        "tags": ["Python", "Kubernetes", "SRE", "Terraform", "Agents"],
        "posted_days_ago": 5,
        "job_url": "https://www.anthropic.com/careers",
        "job_description": (
            "Anthropic is hiring Platform / Reliability Engineers to keep the Claude API "
            "running reliably for millions of developers. You'll own on-call for multi-region "
            "Kubernetes, build internal agentic tools that safely remediate incidents, design "
            "SLOs and error budgets, and partner with product on load-testing new model "
            "releases. Requirements: 7+ years SRE / platform experience, strong Python, "
            "Kubernetes, Terraform, observability, deep on-call maturity. Bonus: experience "
            "with LLM-powered internal tooling, incident-response automation, FinOps."
        ),
    },
    {
        "id": "databricks-k8s",
        "company": "Databricks",
        "role": "Senior Kubernetes Platform Engineer",
        "location": "Remote (US)",
        "salary": "$200k – $270k",
        "tags": ["Kubernetes", "Go", "Terraform", "AWS", "Azure"],
        "posted_days_ago": 6,
        "job_url": "https://www.databricks.com/company/careers",
        "job_description": (
            "Databricks runs a massive multi-cloud Kubernetes fleet powering customer Spark / "
            "ML workloads. We're hiring a Senior Kubernetes Platform Engineer to own cluster "
            "lifecycle, upgrades, operators, and control-plane reliability across AWS and "
            "Azure. Requirements: 7+ years platform engineering, deep Kubernetes expertise, "
            "strong Go or Python, Terraform, multi-cloud experience. Bonus: CKA, custom "
            "operators, OpenShift, service mesh, Karpenter, Helm."
        ),
    },
    {
        "id": "snowflake-agentic",
        "company": "Snowflake",
        "role": "Staff Engineer — Agentic AI & Automation",
        "location": "Remote (US)",
        "salary": "$230k – $310k",
        "tags": ["Python", "LangChain", "FastAPI", "LLM", "SRE"],
        "posted_days_ago": 7,
        "job_url": "https://careers.snowflake.com/",
        "job_description": (
            "Snowflake is hiring a Staff Engineer to lead our Agentic AI automation initiative "
            "— building LangChain-based agents that autonomously triage incidents, manage cloud "
            "infra, and generate runbooks. You'll design the agent tool-calling layer, build "
            "FastAPI services that expose safe infra actions, and integrate with our AIOps "
            "stack. Requirements: 10+ years engineering, production Python, deep LLM + "
            "LangChain experience, Kubernetes, Terraform, SRE mindset. Bonus: BigPanda, "
            "Datadog, ServiceNow, HIPAA/SOX."
        ),
    },
    {
        "id": "hashicorp-terraform",
        "company": "HashiCorp",
        "role": "Senior Software Engineer — Terraform Cloud",
        "location": "Remote (US)",
        "salary": "$185k – $245k",
        "tags": ["Go", "Terraform", "Kubernetes", "PostgreSQL"],
        "posted_days_ago": 8,
        "job_url": "https://www.hashicorp.com/career",
        "job_description": (
            "HashiCorp is hiring a Senior Software Engineer for Terraform Cloud — the managed "
            "SaaS powering thousands of customers' IaC pipelines. You'll build core platform "
            "features in Go, scale our PostgreSQL fleet, and harden our Kubernetes-based "
            "runner infrastructure. Requirements: 5+ years backend engineering, strong Go, "
            "deep Terraform knowledge, PostgreSQL, Kubernetes. Bonus: HashiCorp Vault, Consul, "
            "OPA/Sentinel, CI/CD tooling."
        ),
    },
]


@router.get("")
def list_jobs():
    return {"jobs": _JOBS, "total": len(_JOBS)}


@router.get("/{job_id}")
def get_job(job_id: str):
    for j in _JOBS:
        if j["id"] == job_id:
            return j
    from fastapi import HTTPException, status

    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

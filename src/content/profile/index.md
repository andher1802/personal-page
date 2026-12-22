---
name: Andres Hernandez
fullName: Andres Hernandez-Camacho
pronouns: he/him
role: Senior Geospatial Data Engineer and Data Scientist
# One or two sentences under your name on the home page
tagline: PhD in Geoinformatics. I build cloud-native geospatial data platforms and take spatiotemporal models from research papers to production services.
location: Berlin, Germany
# What you want to be contacted for. Shown in the footer, in /llms.txt and in /index.md.
openTo: senior and staff roles in geospatial data engineering and data science, and consulting or freelance projects
# The "Work with me" page, written for recruiters and companies.
hire:
  # Job titles you fit, worded the way a recruiter would search for them.
  roles:
    - Senior Geospatial Data Engineer
    - Staff Geospatial Data Engineer
    - Senior Geospatial Data Scientist
    - Earth Observation Data Engineer
  engagements:
    - Full-time senior and staff roles
    - Consulting and freelance projects
  workMode: Remote from Berlin, for companies in Germany, the EU and worldwide
  authorization: Authorized to work in Germany
avatar: ./avatar.png
email: andresmauricio.hernandezcamacho@gmail.com
cv: /uploads/andreshernandez_cv.pdf

links:
  - { label: GitHub, url: "https://github.com/andher1802" }
  - { label: Geotechblogs, url: "https://github.com/geotechblogs" }
  - { label: LinkedIn, url: "https://www.linkedin.com/in/andres-hernandez-camacho/" }
  - { label: Google Scholar, url: "https://scholar.google.com/citations?user=AQEGBYEAAAAJ&hl=en" }
  - { label: ResearchGate, url: "https://www.researchgate.net/profile/Andres-Hernandez-5" }

# The fields you work in, most important first. Search engines and AI agents read these as what you know about.
domains:
  - Geoinformatics
  - Geospatial data engineering
  - Spatiotemporal modeling
  - Remote sensing
  - Earth observation
  - Spatial epidemiology

# Facts shown under your name on the home page, between your current job and your languages.
highlights:
  - { label: Experience, value: "13+ years", note: "Research, government and industry" }
  - { label: Published in, value: "JAMA Network Open, Scientific Reports, PLOS ONE", note: "181+ citations", url: /publications/ }
  - { label: Open source, value: "up42-py, the UP42 Python SDK", note: "Led for 1.5 years, 56,000+ downloads", url: "https://github.com/up42/up42-py" }

# What you do, in groups. `stack` is also your skills list; `evidence` links to proof of each.
expertise:
  - title: Geospatial data engineering
    summary: Pipelines, APIs and platforms for satellite imagery and vector data, tested and deployed on Kubernetes.
    stack: [Python, PostGIS, GDAL, DuckDB, dbt, FastAPI, Docker, Kubernetes, Helm, GCP, AWS]
    evidence:
      - { label: "up42-py, the open-source SDK", url: "https://github.com/up42/up42-py" }
      - { label: "A cloud-native geospatial platform, in three parts", url: /blog/geospatial_data_engineering/main_page/ }
      - { label: "UP42 ArcGIS Pro Add-in", url: /projects/up42addin/ }
  - title: Spatiotemporal data science
    summary: Statistical and machine-learning models of how risk moves through space and time, built to run in production.
    stack: [R, INLA, Bayesian BYM models, Mixed-effect models, Random Forest, Kriging, Spline interpolation]
    evidence:
      - { label: "Tick-activity forecast for Tekenradar", url: "https://www.utwente.nl/en/news/2020/6/671793/check-tick-activity-in-your-area" }
      - { label: "Opioid overdose hotspots in Ohio", url: /projects/opioids/ }
      - { label: "Logistic regression, start to finish", url: /blog/blog-logistic-regression/ }
  - title: Geoinformatics research
    summary: Peer-reviewed spatial epidemiology that joins remote sensing with health records, from one state to a whole country.
    stack: [Remote sensing, Spatial statistics, Disease mapping, Hotspot detection, NLP]
    evidence:
      - { label: "Four studies in peer-reviewed journals", url: /publications/ }
      - { label: "Doctoral thesis, University of Cincinnati", url: "https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=ucin1613686108382205&disposition=inline" }
      - { label: "Robert Bruce McNee Award, 2019", url: /experience/#awards }

# Newest first. `title` exactly as published; `project` is the folder of the project page about the study.
publications:
  - title: "\"Know your epidemic, know your response\": Epidemiological assessment of the substance use disorder crisis in the United States"
    authors: "Hernández A, Lan M, MacKinnon NJ, Branscum AJ, Cuadros DF"
    journal: PLOS ONE
    year: 2021
    date: 2021-05-26
    citation: "PLoS ONE 16(5): e0251502"
    doi: 10.1371/journal.pone.0251502
    url: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0251502
    project: sudmodeling
  - title: "Geographic Variation and Associated Covariates of Diabetes Prevalence in India"
    authors: "Hernandez AM, Jia P, Kim H, Cuadros DF"
    journal: JAMA Network Open
    year: 2020
    citation: "JAMA Netw Open 2020;3(5):e203865"
    doi: 10.1001/jamanetworkopen.2020.3865
    url: https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2765281
    project: diabetesindia
  - title: "Epidemiological and geospatial profile of the prescription opioid crisis in Ohio, United States"
    authors: "Hernandez A, Branscum AJ, Li J, MacKinnon NJ, Hincapie AL, Cuadros DF"
    journal: Scientific Reports
    year: 2020
    date: 2020-03-09
    citation: "Sci Rep 10, 4341 (2020)"
    doi: 10.1038/s41598-020-61281-y
    url: https://www.nature.com/articles/s41598-020-61281-y
    project: opioids
  - title: "Using Nonexperts for Annotating Pharmacokinetic Drug-Drug Interaction Mentions in Product Labeling: A Feasibility Study"
    authors: "Hochheiser H, et al."
    journal: JMIR Research Protocols
    year: 2016
    date: 2016-04-11
    citation: "JMIR Res Protoc 2016;5(2):e40"
    url: https://www.researchprotocols.org/2016/2/e40/

languages:
  - { name: Spanish, level: Native speaker }
  - { name: English, level: C1 }
  - { name: German, level: B1 }

awards:
  - title: Robert Bruce McNee Award (2019)
    url: https://www.artsci.uc.edu/natural-sciences/geography/academic-programs/financial-information.html
    awarder: University of Cincinnati
    summary: Awarded for outstanding academic achievement and research contributions.

# Places drawn on the home page map. Coordinates are [longitude, latitude].
# Each job or degree below points at one of these by name; the map colours
# itself from the years spent in each place. Where it is known, the point is
# the institution itself, not the city centre.
places:
  Bogotá: [-74.0746, 4.6009]      # MinTIC, Edificio Murillo Toro
  Pittsburgh: [-79.9532, 40.4444] # University of Pittsburgh, Cathedral of Learning
  Cincinnati: [-84.5150, 39.1329] # University of Cincinnati, main campus
  Enschede: [6.8537, 52.2383]     # University of Twente campus (ITC)
  The Hague: [4.30, 52.07]
  Berlin: [13.4251, 52.5093]      # UP42 office: confirm the address

# Newest first. Leave `end` out for a current job. Summaries accept Markdown.
work:
  - title: "Senior data engineer"
    org: "UP42, Berlin, Germany"
    url: https://up42.com/
    place: Berlin
    start: 2022-03-01
    summary: |
      - Owned and led the open-source Python SDK [up42-py](https://github.com/up42/up42-py) for 1.5 years, driving its adoption to 56,000+ downloads (Anaconda) and serving as the top committer to ship all core features.
      - Single-handedly designed, built, and shipped the [UP42 ArcGIS Pro Add-in](https://docs.up42.com/help/arcgis-addin). Engineered the full-stack product to integrate the entire platform's commercial marketplace (search, AOI selection, purchase) directly into the Esri ecosystem. Selected to present the product's architecture and technical challenges at the 2022 Esri European Developer Summit. 
      - Engineered a novel oblique imagery data product PoC, creating a new backend process (GCP, Kubernetes) to automate 3D reconstruction workflows—a capability the provider's API did not offer. More than 10k euros sold in 9 months.

  - title: "Data & DevOps Consultant"
    org: "Aegon Netherlands, via Alten NL, The Hague, Netherlands"
    url: https://www.aegon.nl/particulier/
    place: The Hague
    start: 2021-06-01
    end: 2022-03-01
    summary: |
      - Architected and executed the migration of all non-production CI/CD test pipelines from Azure to AWS, decoupling testing from production environments.
      - This initiative resolved critical platform stability issues, eliminated resource contention, and freed up an estimated 30% of production cluster resources.

  - title: "Geospatial Data scientist"
    org: "University of Twente (ITC), Enschede, Netherlands"
    url: https://www.itc.nl/
    place: Enschede
    start: 2020-08-01
    end: 2021-06-01
    summary: |
      - Operationalized a PhD-level spatiotemporal model (Random Forest) to create a [production-ready forecast](https://www.utwente.nl/en/news/2020/6/671793/check-tick-activity-in-your-area) of tick-borne disease risk for the public-facing ["Tekensignalering" warning app](https://www.tekenradar.nl/home).
      - Engineered the complete data pipeline, performing advanced geospatial interpolation (Kriging, Spline) to create continuous climatic raster surfaces from sparse weather station data.

  - title: "Doctoral researcher"
    org: "University of Cincinnati, College of Arts and Sciences, Cincinnati, OH, USA"
    url: https://www.artsci.uc.edu/natural-sciences/geography.html
    place: Cincinnati
    start: 2017-08-01
    end: 2020-08-01
    summary: |
      - Authored/co-authored 4+ first-author papers in high-impact journals, including JAMA Network Open and PLOS ONE, resulting in 181+ career citations.
      - Research identifying [opioid "hotspots"](https://www.uc.edu/news/articles/2020/03/n20898548.html?fbclid=IwAR2B7wGIu-lLObSCW1zTQIPSGvmeRbt3dwNYSu_50XjDzdyMDbkrq7T_rEo) and [substance use disorder trends](https://www.uc.edu/news/articles/2021/05/uc-opioid-study-identifies-at-risk-populations-in-america.html) was featured in U.S. News & World Report, ScienceDaily, and MedicalXpress.
      - Developed novel spatiotemporal statistical models to merge remote sensing data with terrestrial health metrics, analyzing drivers of epidemics and the opioid crisis.

  - title: "Head of ICT and Health program"
    org: "Ministry of ICT - Republic of Colombia, Bogota D.C., Colombia"
    url: https://mintic.gov.co/portal/inicio/
    place: Bogotá
    start: 2015-04-01
    end: 2017-08-01
    summary: |
      - Conceived and led the ['ClicSalud'](https://www.minsalud.gov.co/Paginas/20.000-colombianos-ya-tienen-ClicSalud.aspx) national health-tech program from concept to public launch, acquiring 20,000+ users in the first 3 months.
      - Managed the full product lifecycle, delivering a platform for medication price transparency and public reporting on healthcare provider (EPS) quality.
      - Served as the primary strategic liaison between the Ministry of ICT, Ministry of Health, and the Presidency, translating high-level policy goals into actionable technology projects.
      - Acted as the national spokesperson for health-tech, presenting strategy to audiences of 1,000+ people, appearing on [national TV](https://youtu.be/-jdWIDBPF0o?t=210), and co-authoring the national plan for telemedicine and EHR interoperability.

  - title: "Research Scholar"
    org: "University of Pittsburgh, School of Medicine, Department of Biomedical Informatics, Pittsburgh, PA, USA"
    url: https://www.dbmi.pitt.edu/
    place: Pittsburgh
    start: 2012-08-01
    end: 2014-08-01
    summary: |
      - Contributed to a U.S. National Institutes of Health (NIH)-funded project on global health informatics.
      - Co-authored a peer-reviewed paper (JMIR) on a feasibility study for an Artificial Intelligence (AI) system to extract drug-drug interactions (DDI) from unstructured FDA product labels. 
      - This role was a direct continuation of my Master's thesis, which focused on designing an NLP system to support DDI detection.

education:
  - title: "Ph.D. Geoinformatics (Health AI Focus)"
    org: "University of Cincinnati, Cincinnati, OH, USA"
    place: Cincinnati
    start: 2017-08-01
    end: 2020-12-08
    link: { label: Read Thesis, url: "https://etd.ohiolink.edu/acprod/odb_etd/ws/send_file/send?accession=ucin1613686108382205&disposition=inline" }
    summary: |
      GPA: 3.98/4.0

      Thesis on Spatial-temporal Modeling of the Social Health Determinants Impact on the Epidemiology of Diseases in Low-, Middle-, and High-income Settings. AI applications for disease modeling using satellite imagery and Machine learning Techniques.

  - title: "M.Sc. Biomedical Informatics"
    org: "University of Pittsburgh, Pittsburgh, PA, USA"
    place: Pittsburgh
    start: 2012-08-01
    end: 2014-12-08
    link: { label: Read Thesis Paper, url: "https://www.researchprotocols.org/2016/2/e40/PDF" }
    summary: |
      GPA: 3.52/4.0

      Specialized in natural language processing for medical applications.

  - title: "Specialization in Project Management"
    org: "Universidad EAN, Bogota D.C., Colombia"
    place: Bogotá
    start: 2010-07-01
    end: 2011-08-10
    summary: |
      GPA: 92/100

  - title: "B.Sc. Electronics Engineering"
    org: "Pontificia Universidad Javeriana, Bogota D.C., Colombia"
    place: Bogotá
    start: 2002-02-01
    end: 2009-09-05
    summary: |
      Thesis grade: 5.0/5.0

---

Andres Hernandez-Camacho is a senior geospatial data engineer and data scientist with 13+ years of experience bridging the gap between advanced research and production-scale engineering. His PhD in Geoinformatics led to publications in JAMA Network Open and PLOS ONE with 181+ citations. His research has been recognized by the World Health
Organization (WHO) and featured in U.S. News & World Report.

Andres is also a "full-stack" scientist-engineer who designs complex spatiotemporal ML models and deploys them as
scalable, cloud-native services (GCP, Kubernetes, Docker). He is a proven leader in health tech in developing settings: as a product owner he managed government-level stakeholders and launched a national health-tech application to 20,000+ users in 3 months.

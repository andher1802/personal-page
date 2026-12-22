---
title: "Substance Use Disorder Deaths in the United States: A Spatiotemporal Model"
date: 2021-06-01
summary: "A national assessment of U.S. substance use disorder deaths from over a decade of CDC data, mapping hotspots and who is most at risk. Published in PLOS ONE."
image: ./card.jpg # link preview: a screenshot of the map below
imageAlt: "Map of the United States with hotspot states raised by relative risk"
link: https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0251502
role: First author, doctoral researcher
methods: ["Bayesian spatiotemporal models (BYM)", "Geospatial clustering"]
tools: ["R", "Python"]
outcome: 39% higher risk of death for each extra day of mental distress
tags:
  - "Spatiotemporal Statistics"
  - "Bayesian Modeling (BYM)"
  - "Geoinformatics"
  - "R"
  - "Python"
# State groups and their relative risk: Results section of the paper (PLoS ONE 16(5): e0251502).
map:
  caption: "The states the paper names for its two main hotspot areas and for its lowest-risk region, with the relative risk (RR) it reports for each group. The 25 hotspots cover parts of these states, not whole states."
  unit: Relative risk of SUD-related death
  pitch: 50
  bearing: 0
  relief: 0.035
  layers:
    - { name: "Eastern hotspot states", states: [Ohio, Pennsylvania, Kentucky, West Virginia, Indiana, Tennessee], value: 1.44, label: RR 1.44, at: [-83.2, 38.6] }
    - { name: "Pacific and Southwest hotspot states", states: [California, Utah, Colorado, Arizona, Nevada, New Mexico], value: 1.49, label: RR 1.49, at: [-113.5, 37.0] }
    - { name: "West North Central states, lowest risk", states: [North Dakota, South Dakota, Nebraska, Iowa, Kansas, Missouri, Minnesota], value: 0.50, label: RR 0.50, at: [-98.5, 43.5] }
---

As a core part of my PhD research, I led this national-level epidemiological assessment of the U.S. substance use disorder (SUD) crisis. I analyzed over a decade of CDC mortality data  to characterize the ["micro-epidemics"](https://www.uc.edu/news/articles/2021/05/uc-opioid-study-identifies-at-risk-populations-in-america.html) driving the national trend. My work involved developing novel spatiotemporal statistical models to identify not just where the epidemic was clustered (in the West and Mid-west), but who was most vulnerable. 

To deconstruct this complex crisis, I engineered advanced statistical models to quantify the hidden community-level and individual risks driving overdoses. Then, I identified the geospatial clustering to pinpoint the epidemic's true epicenters across the U.S. Finally, I built spatiotemporal models to represent the data, revealing not just where the hotspots were, but how they were accelerating and spreading over time. 

The models revealed a sharp, emerging surge in the Black male population and quantified a 39% increase in mortality risk for every additional average day of mental distress, resulting in a new, high-resolution understanding of the epidemic, enabling a "Know Your Epidemic, Know Your Response" strategy. Resulting in 3 main actionable outcomes:

1. **Identified Emerging Threats**: The models confirmed that while White males had the highest overall mortality, they also detected a recent and alarming 104% surge in mortality among Black males since 2014, identifying a rapidly emerging vulnerable population.

2. **Quantified Community-Level Risk**: I translated vague concepts like "community health" into hard numbers. The models showed that just one additional average day of mental distress per month in a county could increase the relative risk of an overdose death by 39%.

3. **Created an Actionable Map**: Instead of a simple map of overdose rates, I delivered a detailed risk map that identified major, distinct hotspots in the Midwest (Ohio, KY, WV) and the Southwest (CA, AZ, NM). This allows public health officials to stop guessing and allocate resources—from naloxone access to mental health support—directly to the populations and locations that need them most.

This work was published in the high-impact journal PLOS ONE and was featured in [U.S. News](https://www.usnews.com/news/health-news/articles/2021-06-01/do-you-live-in-a-us-opioid-od-hotspot?src=usn_fb&fbclid=IwAR2Ou9dJpE-tsOnRCaQNTvQPAdqNb-eXlY48tr43Jlz0OVHTnGalbdBadY8) & World Report and [ScienceDaily](https://www.sciencedaily.com/releases/2020/03/200319125140.htm) as a guideline for designing and targeting public health interventions.

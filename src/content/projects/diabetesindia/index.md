---
title: "Diabetes Hotspots Across India: Mapping a National Epidemic in 803,164 People"
date: 2020-06-01
summary: "Spatial analysis of diabetes in 803,164 people across India that identified four major hotspots. Published in JAMA Network Open."
image: ./card.jpg # link preview: a screenshot of the map below
imageAlt: "Map of India with the four diabetes hotspots drawn as columns"
link: https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2765281
role: First author, lead analyst
methods: ["Spatial statistics", "Mixed-effect logistic regression"]
tools: ["R", "MapboxGL"]
outcome: Four major hotspots, and an Invited Commentary from the journal
tags:
  - "Spatial Statistics"
  - "Logistic Regression"
  - "Mixed Effect Models"
  - "Geoinformatics"
  - "Data Visualization (MapboxGL)"
  - "R"
# Radius and prevalence: Table 2 of the paper (JAMA Netw Open 2020;3(5):e203865).
# The table gives no cluster centres, so the `at` values are approximate. Replace them with the real ones.
map:
  caption: "The four diabetes hotspots, with the radius and prevalence from Table 2 of the paper. Circle centres are approximate, placed on the states the paper names."
  unit: Diabetes prevalence, %
  pitch: 48
  bearing: 12
  relief: 0.12
  layers:
    - { name: "Andhra Pradesh and Telangana", at: [80.0, 17.0], radiusKm: 373.55, value: 3.01, label: "3.01%" }
    - { name: "Tamil Nadu and Kerala", at: [77.0, 10.5], radiusKm: 356.16, value: 4.32, label: "4.32%" }
    - { name: "East Odisha", at: [85.6, 20.4], radiusKm: 147.96, value: 2.81, label: "2.81%" }
    - { name: Goa, at: [74.0, 15.35], radiusKm: 58.09, value: 4.43, label: "4.43%", side: left }
---

As a lead author on this study, I designed a novel analytical framework to map a national-scale epidemic. My innovation was to use advanced spatial statistical techniques not just on environmental data, but to analyze the complex interplay between diabetes and a full range of sociodemographic, behavioral, and epidemiological triggers .

Analyzing a massive dataset of 803,164 individuals, my models:
1. Identified 4 major, previously unquantified "hotspots" of diabetes prevalence .
2. Quantified the precise behavioral risk factors (e.g., showing that smoking could triple the odds of diabetes ).
3. Investigated the geographic overlap with Tuberculosis (TB) for the first time at a national scale.

This research was published in JAMA Network Open and was selected by the journal's editors for a special "Invited Commentary". In the commentary, Dr. Daniel J. Corsi, PhD, of the University of Ottawa's School of Epidemiology and Public Health, praised the work as a **"significant contribution"** , a **"novel analysis"** , and a **"valuable contribution"** with direct **"implications for disease control priority setting in India"**.

**Links**:
- [Read the "Invited Commentary" on My Paper](https://jamanetwork.com/journals/jamanetworkopen/fullarticle/2765277)

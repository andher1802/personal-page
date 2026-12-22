---
title: "UP42 ArcGIS Pro Add-in"
date: 2022-11-01
summary: "The UP42 ArcGIS Pro Add-in, designed, built and shipped by one developer: search, order and load satellite imagery inside ArcGIS Pro."
image: ./card.jpg # link preview: a screenshot of the map below
imageAlt: "Map of Berlin with an area of interest and satellite scene footprints"
link: https://docs.up42.com/help/arcgis-addin
role: Sole developer
tools: ["ArcGIS Pro SDK", ".NET (C#)", "WPF", "MVVM"]
outcome: Presented at the 2022 Esri European Developer Summit
tags:
  - "Product Design"
  - "ArcGIS Pro SDK"
  - ".NET (C#)"
  - "MVVM"
  - "WPF"
# An illustration, not order data: change the shapes freely.
map:
  caption: "Illustration of a catalog search in the add-in: an area of interest over Berlin and the footprints of scenes that cover it. Not real order data."
  pitch: 52
  bearing: -20
  layers:
    - { name: Area of interest, label: AOI, polygon: [[13.33, 52.48], [13.47, 52.48], [13.47, 52.55], [13.33, 52.55]] }
    - { name: Scene footprint 1, marker: false, polygon: [[13.22, 52.44], [13.43, 52.46], [13.41, 52.60], [13.20, 52.58]] }
    - { name: Scene footprint 2, marker: false, polygon: [[13.38, 52.45], [13.59, 52.47], [13.57, 52.61], [13.36, 52.59]] }
    - { name: Scene footprint 3, marker: false, polygon: [[13.27, 52.40], [13.52, 52.42], [13.51, 52.50], [13.26, 52.48]] }
---

The satellite data ecosystem is fragmented, forcing users to jump between multiple platforms. My challenge was to bridge this gap by bringing the entire UP42 "single access point" directly into the Esri ecosystem, the world's most-used desktop GIS.

As the sole developer, I single-handedly designed, built, and shipped the UP42 ArcGIS Pro Add-in from concept to launch.

**V1.0 (Storage Access)**: I engineered the initial release, which allowed users to log into their UP42 account, browse their existing storage of purchased imagery, and download/add data directly to their map layers.

**V2.0 (Full Catalog & Ordering)**: I then led the V2.0 upgrade, which delivered the full marketplace experience. Users can now draw an Area of Interest (AOI), search the entire UP42 catalog, filter by date or cloud cover, and place new commercial orders—all without ever leaving ArcGIS Pro.

This required building a multithreaded application using the .NET SDK, implementing the MVVM design pattern, and managing a CI/CD pipeline for automated testing and versioned releases.

In recognition of this work, I was selected to present the product's architecture and technical challenges at the 2022 Esri European Developer Summit.

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary audience: people reviewing the author's portfolio, such as hiring managers, engineers and instructors. They open the dashboard to judge what the author can build: a full-stack data app with a real database, an API and an interactive frontend. They usually explore it for a few minutes, try the filters and add a chart.

## Product Purpose
A one-page dashboard for exploring how where people live and work relates to the cancers they get. It covers country and region, occupation and industry, workplace hazards, air quality (AQI) and linked genes. Success means a visitor understands the goal right away, gets meaningful views by filtering and building their own charts, and comes away with a clear sense of the author's craft.

## Positioning
Visitors don't just view fixed charts. They build their own: they choose what to group by and which measure to show, including the rate of one cancer within each group. Every panel and chart follows one shared set of filters. It is a portfolio piece, so the quality of the build is part of what it demonstrates.

## Operating Context
- A MySQL database run in Docker, with a FastAPI backend at `/api` serving cases, genes, stats and lookups.
- A React (Vite + TypeScript) frontend.
- `make up` starts everything locally.
- Charts are saved in the visitor's browser (localStorage).

## Capabilities and Constraints
- Global filters live in a dropdown in the header, with the active filters shown as removable chips:
  - region, country, occupation, industry, workplace hazard, cancer type, gene, sex, stage;
  - AQI range and diagnosis year range.
- The Cases panel and the Linked genes panel use infinite scroll.
- Visitors can add, edit, reorder and remove charts. Chart types are bar, share bar, line and table, with hover tooltips showing exact numbers.
- The data is a mix: real reference lists (countries, cancers, genes and similar) combined with sample or generated patient records. The patient-level figures are not real findings.

## Brand Commitments
- Name: "Cancer DB Dashboard".
- Must work in both light and dark mode, following the system setting.

## Evidence on Hand
- The dataset is in `data/` and `cancer_db_gen.sql`.
- The patient records are sample data. Do not present them as real epidemiological results, and do not invent claims of real-world accuracy, users or endorsements.

## Product Principles
- The goal is clear at a glance. Instructions are minimal and sit only where they are needed.
- Visitors ask their own questions, and the dashboard answers them through filters and custom charts.
- Every number can be traced: hovering shows the exact values and the counts behind them.
- Honest about the data: sample records are never presented as real findings.

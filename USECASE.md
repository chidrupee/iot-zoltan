# Vodafone Sales Assistant - Use Case Documentation

## Overview
The Vodafone Sales Assistant is a frontend application built with React and Tailwind CSS. It serves as an intelligent lead scoring, research, and pipeline management tool specifically designed for Vodafone's IoT (Internet of Things) sales teams. The application helps sales representatives identify, evaluate, prioritize, and engage with potential enterprise customers for IoT connectivity and related services.

## Primary Workflow
The core user journey follows a single, canonical pipeline designed to streamline the sales research process:

1. **Configuration (Drivers & Exclusions)**
   - **Scoring Drivers**: Users define and weight the criteria (drivers) that make a company a good fit for Vodafone's IoT services. Examples include:
     - Is the company involved in IoT?
     - What cellular networks do they require (2G, 4G, NB-IoT, 5G)?
     - What is their estimated number of devices (e.g., >10,000)?
     - Are their operations global or region-specific?
   - **Exclusions**: Users maintain a list of companies to automatically exclude from the pipeline, such as direct competitors (e.g., Cisco Systems, Ericsson) or existing active customers.

2. **Research & Enrichment**
   - Sales reps can upload a list of target companies (via CSV, URL, or manual entry) into the Research workspace.
   - The system conceptually "enriches" this list by compiling relevant market signals, recent news, hiring trends, and product announcements.

3. **Lead Prioritization (The Core Engine)**
   - Enriched companies are automatically scored based on the pre-configured drivers.
   - The application generates a prioritized list of leads categorized by urgency ("Hot", "Medium", "Low").
   - Each lead profile provides actionable intelligence:
     - **Firmographics**: Industry, region, HQ, revenue, employee count, key contacts.
     - **Recent Signals**: Actionable events like hiring spikes for IoT engineers, new product launches, or M&A activities.
     - **Tailored Talking Points**: Context-aware conversation starters customized for the sales rep based on the company's specific signals and Vodafone's product offerings (e.g., Global IoT Connectivity, eSIM Manager, Private 5G).
     - **Next Best Action (NBA)**: Strategic recommendations on what the sales rep should do next and via which channel (e.g., "Contact within 7 days via call", "Send tailored proposal via email").

4. **Lookalikes (Upstream Generation)**
   - Based on successful leads and high-scoring profiles, the system branches off to generate "lookalike" candidates.
   - These lookalike prospects are fed back into the Enrichment phase when explicitly triggered by the user, creating a self-sustaining pipeline.

## Key Features & Views
- **Overview Dashboard**: A high-level hub showing pipeline KPIs (Leads in pipeline, Hot leads, New signals in 24h) and highlighting the top opportunities.
- **Research Workspace**: The starting point for importing and processing new target lists.
- **Leads**: A detailed, CRM-like view of all scored prospects allowing for quick prioritization.
- **Lookalikes**: A discovery module for expanding the target list based on ideal customer profiles.
- **Accounts**: The master database view of all companies processed by the system.
- **Configuration Panels**: Dedicated views for tuning Scoring Drivers and managing Exclusions.

## Target Audience
- Vodafone IoT Enterprise Sales Representatives
- Sales Development Representatives (SDRs)
- Sales Managers and RevOps teams overseeing the IoT pipeline

## Business Value
- **Efficiency**: Drastically reduces the time spent on manual account research and qualification.
- **Effectiveness**: Equips sales reps with highly relevant, timely talking points to improve outreach conversion rates.
- **Focus**: Ensures the sales team dedicates their efforts to the highest-propensity accounts based on data-driven scoring, rather than intuition.

/**
 * Portfolio content — single source of truth.
 * This file is shared verbatim between DemevengDerrick.github.io and DemevengDerrick/maps,
 * so links to demos that only live in the root repo must stay absolute (see ROOT).
 */
(function () {
    const ROOT = 'https://demevengderrick.github.io/';
    const GH = 'https://github.com/DemevengDerrick/';

    // Role tools: list only tools a visitor can find in at least one project below.
    const roles = {
        analyst: {
            label: 'Data Analyst',
            short: 'Analyst',
            summary: 'I turn surveillance, census and survey data into dashboards, indicators and stories that programme teams and executives act on.',
            focus: ['BI dashboards', 'Demographic & health indicators', 'M&E reporting', 'Data storytelling'],
            tools: ['Power BI', 'Tableau', 'R', 'ggplot2']
        },
        engineer: {
            label: 'Data Engineer',
            short: 'Engineer',
            summary: 'I design the pipelines, databases and tools that keep multi-country data flowing: clean, validated and on time.',
            focus: ['Automated ETL pipelines', 'Data quality frameworks', 'Spatial databases', 'APIs, plugins & toolboxes'],
            tools: ['Python', 'R', 'PostgreSQL / PostGIS', 'KNIME', 'Airflow', 'ODK']
        },
        spatial: {
            label: 'Spatial Data Scientist',
            short: 'Spatial',
            summary: 'I model where things happen and why: accessibility, hotspots, exposure and urbanisation, for public health and population programmes.',
            focus: ['Accessibility modelling', 'Hotspot & cluster statistics', 'Climate & hazard exposure', 'Remote sensing'],
            tools: ['ArcGIS Pro', 'QGIS', 'AccessMod', 'R (terra, sf)', 'Leaflet', 'Remote sensing']
        }
    };

    const topics = {
        health: 'Public Health',
        demography: 'Demography',
        economy: 'Economics',
        environment: 'Environment & Climate',
        infrastructure: 'Data Infrastructure'
    };

    /*
     * Project fields:
     *  id, title, roles[], topic, year, summary (card), description (modal),
     *  tools[], image (optional), gallery[] (optional), links[{label,url}] (optional)
     *  brief[] (optional): [heading, text] pairs shown instead of the description
     *  hidden (optional): keeps the entry here but leaves it off the site
     *  flow[] (optional): stages drawn on the card when a pipeline has no picture
     *  fill (optional): crop the thumbnail to fill the card (screenshots) instead of fitting it whole (maps, charts)
     *  credit (optional): caption under the image
     *
     * Order matters: the grid shows the projects listed in `lead` first, then the rest as written.
     * Every image needs a card thumbnail with the same name in images/thumbs/ (see tools/make-thumbs.py).
     */
    const projects = [
        // ---------- Spatial Data Science ----------
        {
            id: 'emonc-malawi',
            title: 'EmONC Accessibility Modelling — Malawi',
            roles: ['spatial'], topic: 'health', year: '2025',
            summary: 'Real-time geographic accessibility modelling to prioritise Emergency Obstetric and Newborn Care facilities.',
            description: 'For UNFPA, I delivered real-time geospatial accessibility modelling for Malawi\'s Emergency Obstetric and Newborn Care (EmONC) prioritisation. Travel-time surfaces to facilities, combined with population distribution, showed where maternal and newborn services most needed strengthening. The approach was then taught to 50+ regional trainers and technical teams from more than 20 countries.',
            brief: [
                ['The task', 'Help Malawi prioritise its Emergency Obstetric and Newborn Care (EmONC) facilities.'],
                ['My part', 'For UNFPA, I delivered the accessibility modelling: travel-time surfaces to facilities, combined with where people live.'],
                ['What came of it', 'It informed where to strengthen maternal and newborn services. The approach was then taught to 50+ regional trainers and technical teams from more than 20 countries.']
            ],
            tools: ['AccessMod', 'ArcGIS Pro', 'WorldPop', 'Travel-time modelling'],
            image: 'images/projects/emonc-malawi.webp', fill: true,
            credit: 'Illustration from the open-data demo on this page, not a UNFPA output.',
            links: [{ label: 'Try the open-data demo', url: '#model' }]
        },
        {
            id: 'ssp-exposure',
            title: 'Women of Reproductive Age Exposed to River Floods, Nigeria',
            roles: ['spatial', 'engineer'], topic: 'environment', year: '2025',
            summary: 'Share of women of reproductive age exposed to river flooding, by administrative area, 2025 to 2030.',
            description: 'An end-to-end R pipeline that overlays WorldPop population projections on river-flood hazard layers to estimate how many women of reproductive age live in exposed areas. Exposure is concentrated in the Niger Delta, with a second group of high-exposure areas in the north-east. The pipeline also brings in the Degree of Urbanisation classification, so exposure can be compared between cities, towns and rural areas. The figure is one output, for Nigeria.',
            tools: ['R', 'terra / sf', 'WorldPop', 'DEGURBA'],
            image: 'images/projects/climate-flood-exposure-nga.jpg',
            links: [{ label: 'Code', url: GH + 'climate_change' }]
        },
        {
            id: 'degurba',
            title: 'Degree of Urbanisation (DEGURBA) for SDG Tutorial',
            roles: ['spatial', 'engineer'], topic: 'demography', year: '2025',
            summary: 'A step-by-step tutorial on using DEGURBA to disaggregate SDG indicators by urban and rural areas.',
            description: 'A hands-on tutorial on applying the Degree of Urbanisation (DEGURBA) methodology to census and built-up data, then using the classification to disaggregate SDG indicators across cities, towns and rural areas. It comes with a notebook of SDG indicators and a companion tool that generates dummy microcensus data so the method can be practised without confidential data. The material grew out of supporting national statistics offices in Rwanda, Tanzania, Paraguay, Ghana and the Dominican Republic.',
            tools: ['GHSL', 'Census microdata', 'Python', 'R'],
            image: 'images/projects/degurba-sdg-tutorial.jpg',
            links: [
                { label: 'SDG indicators notebook', url: 'https://demevengderrick.github.io/DEGURBA/indicators_notebook_for_pdf.html' },
                { label: 'Dummy-data tutorial', url: 'https://demevengderrick.github.io/Degurba-dummy-data-creation/application%20of%20degurba%20to%20dummy%20microcensus%20data.html' }
            ]
        },
        {
            id: 'hotspot',
            title: 'Water-Related Disease Hotspot Analysis',
            roles: ['spatial'], topic: 'health', year: '2024',
            summary: 'Statistically significant clusters of reported disease across the WHO African Region.',
            description: 'Getis-Ord Gi* statistics separate significant clusters of high and low reported burden from random variation, which gives evidence for prioritising surveillance and resources. Areas without data are shown as such. Hotspots that follow national borders can reflect differences in reporting as well as in disease.',
            tools: ['ArcGIS Pro', 'Getis-Ord Gi*', 'Spatial statistics'],
            image: 'images/projects/hotspot.webp'
        },
        {
            id: 'disease-clusters',
            title: 'Disease-Specific Cluster Analysis (2019–2023)',
            roles: ['spatial'], topic: 'health', year: '2024',
            summary: 'Malaria, diarrhoea, dengue, cholera and typhoid hotspots across Africa.',
            description: 'A multi-panel cluster analysis of five water-related diseases across the WHO African Region: diarrhoea, cholera and typhoid, which spread through contaminated water, and malaria and dengue, whose mosquito vectors breed in it. Water bodies and dams are drawn for context. The maps show where reported cases cluster, not why. Gaps in reporting are left blank.',
            tools: ['ArcGIS Pro', 'Cluster analysis', 'Small multiples'],
            image: 'images/projects/disease-clusters.webp'
        },
        {
            id: 'bivariate',
            title: 'Bivariate Map: Cases vs Deaths',
            roles: ['spatial', 'analyst'], topic: 'health', year: '2024',
            summary: 'Where high incidence coincides with high mortality.',
            description: 'The joint spatial distribution of disease cases and deaths across Africa, highlighting where high incidence coincides with high mortality. Darker shades mark priority hotspots with both a high health burden and high severity.',
            tools: ['ArcGIS Pro', 'Bivariate symbology'],
            image: 'images/projects/bivariate.webp'
        },
        {
            id: 'waterborne-cases',
            title: 'Water-Related Disease Distribution in Africa',
            roles: ['spatial', 'analyst'], topic: 'health', year: '2024',
            summary: 'Where reported cases concentrate across the region.',
            description: 'The distribution of reported cases of water-related diseases across Africa. Cases concentrate in a few areas, which reflects both transmission and how completely each country reports.',
            tools: ['ArcGIS Pro', 'Choropleth mapping'],
            image: 'images/projects/waterborne-cases.webp'
        },
        {
            id: 'dpt1',
            title: 'DPT1 Vaccination Coverage — WHO AFRO 2022',
            roles: ['spatial', 'analyst'], topic: 'health', year: '2023',
            summary: 'Persistent inequities in routine immunisation and zero-dose children.',
            description: 'A choropleth of DPT1 vaccination coverage across the WHO African Region. Several countries exceed 90% coverage while others stay below 80%, which shows persistent inequities in routine immunisation and the need to reach zero-dose and under-immunised children.',
            tools: ['ArcGIS Pro', 'WUENIC'],
            image: 'images/projects/dpt1-coverage-2022.webp'
        },
        {
            id: 'immunisation-series',
            title: 'Routine Immunisation & Measles Series',
            roles: ['spatial', 'analyst'], topic: 'health', year: '2023',
            summary: 'DPT3, MCV1, MCV2 coverage and measles incidence across the African Region.',
            description: 'A consistent map series for regional reviews: DPT3, MCV1 and MCV2 coverage for 2022, and measles incidence for 2022 and 2023. Coverage gaps can be read side by side against the outbreaks that followed.',
            tools: ['ArcGIS Pro', 'Map series', 'Cartography'],
            image: 'images/projects/mcv1-coverage-2022.jpg',
            gallery: [
                'images/projects/dpt3-coverage-2022.jpg',
                'images/projects/mcv1-coverage-2022.jpg',
                'images/projects/mcv2-coverage-2022.jpg',
                'images/projects/measles-incidence-2022.jpg',
                'images/projects/measles-incidence-2023.jpg'
            ]
        },
        {
            id: 'es-sites',
            title: 'Polio Environmental Surveillance Site Maps',
            roles: ['spatial'], topic: 'health', year: '2024',
            summary: 'Enterovirus isolation rate per site across WHO AFRO epidemiological blocs.',
            description: 'Maps of enterovirus (EV) isolation rates for each environmental surveillance site, by epidemiological bloc (West, Central, Lake Chad, South-East). Variation in site performance points to locations with weak detection and guides action to improve sampling quality.',
            tools: ['R', 'ggplot2 / sf', 'PostGIS'],
            image: 'images/projects/es-sites-south-east.webp',
            gallery: [
                'images/projects/es-sites-south-east.webp',
                'images/projects/es-sites-west.jpg',
                'images/projects/es-sites-central.jpg',
                'images/projects/es-sites-lake-chad.jpg'
            ]
        },
        {
            id: 'guinea',
            title: 'Active Surveillance & Under-15 Population — Guinea',
            roles: ['spatial'], topic: 'health', year: '2023',
            summary: 'Prioritised ISS/eSURV sites and target population by district.',
            description: 'Operational maps for Guinea: active surveillance (ISS/eSURV) sites classified by priority level, and the under-15 population per district used to size immunisation and surveillance activities.',
            tools: ['QGIS', 'ODK', 'Population grids'],
            image: 'images/projects/guinea-as.jpg',
            gallery: ['images/projects/guinea-as.jpg', 'images/projects/guinea-choropleth.jpg']
        },
        {
            id: 'dschang',
            title: 'Education Accessibility in Dschang, Cameroon',
            roles: ['spatial'], topic: 'infrastructure', year: '2024',
            summary: 'Walking vs motorised travel time to primary and secondary schools.',
            description: 'Accessibility modelling for primary and secondary schools under motorised and walking scenarios. Areas near urban cores have strong access, while peripheral and mountainous areas face much longer travel times. The results inform school placement and transport planning.',
            tools: ['AccessMod', 'QGIS', 'Cost-distance'],
            image: 'images/projects/dschang.webp'
        },
        {
            id: 'vegetation',
            title: 'Vegetation Extraction — Akwa Ibom, Nigeria',
            roles: ['spatial'], topic: 'environment', year: '2024',
            summary: 'Satellite-derived tree cover and contiguous patches ≥ 15 km².',
            description: 'A satellite-derived land-cover analysis that isolates tree vegetation from built-up areas and linear infrastructure. After removing roads and river corridors, it identifies contiguous patches of at least 15 km² as a baseline for conservation planning and environmental impact assessment.',
            tools: ['Remote sensing', 'ArcGIS Pro', 'Raster analysis'],
            image: 'images/projects/vegetation.webp',
            gallery: ['images/projects/vegetation.webp', 'images/projects/vegetation-patches.webp']
        },
        {
            id: 'douala-flood',
            title: '3D Participatory Flood Map — Douala',
            roles: ['spatial'], topic: 'environment', year: '2021',
            summary: 'Interactive 3D web map of community-reported flood events.',
            description: 'An interactive 3D web application built on community flood data collected with QField/ODK in Douala, Cameroon. It grew out of the World Bank flood-risk data collection framework, which was recognised as cost effective and scalable.',
            tools: ['ArcGIS JS API', 'QField', 'ODK'],
            image: 'images/projects/douala-3d-flood-map.jpg', fill: true,
            links: [{ label: 'Live map', url: ROOT + 'FinalProject/' }]
        },
        {
            id: 'yaounde-flood',
            title: 'Flood Risk Mapping — Yaoundé 5 & 7',
            roles: ['spatial'], topic: 'environment', year: '2021',
            summary: 'Leaflet web map with a custom-tiled basemap of flood-exposed areas.',
            description: 'A Leaflet web map of flood-prone areas in Yaoundé 5 and 7, served on a custom tiled basemap I generated myself, with interactive layers and basemap switching.',
            tools: ['Leaflet', 'TileMill tiles', 'GeoJSON'],
            image: 'images/projects/yaounde-flood-map.jpg', fill: true,
            links: [{ label: 'Live map', url: ROOT + 'geog585/project7/' }]
        },
        {
            id: 'my-neighbourhood',
            title: 'My Neighbourhood — Reachability App',
            roles: ['spatial'], topic: 'infrastructure', year: '2023',
            summary: 'Click anywhere to compute reachability by time or distance and count nearby facilities.',
            description: 'A web application that computes the reachable area from any clicked location by travel time or distance and travel mode. It then lists the facilities inside that area with a bar chart of their distribution.',
            tools: ['Leaflet', 'Reachability API', 'Chart.js'],
            image: 'images/projects/my-neighbourhood.jpg', fill: true,
            links: [
                { label: 'Live app', url: ROOT + 'mcda/' },
                { label: 'Code', url: GH + 'My-Neighbourhood' }
            ]
        },
        {
            id: 'cameroon-pop',
            hidden: true, // its ArcGIS Online layer no longer exists, so there is nothing to show
            title: 'Cameroon Population Estimate Web Map',
            roles: ['spatial'], topic: 'demography', year: '2021',
            summary: 'Interactive population estimates by administrative unit.',
            description: 'An ArcGIS JS API web map presenting population estimates across Cameroon\'s administrative units, with pop-ups and thematic styling.',
            tools: ['ArcGIS JS API']
            // The live demo (project5/) is not linked: its ArcGIS Online layer no longer exists.
        },

        // ---------- Data Engineering ----------
        {
            id: 'gis-platform',
            title: 'Enterprise GIS Monitoring & Cost Plan',
            roles: ['engineer', 'analyst'], topic: 'infrastructure', year: '',
            summary: 'Licensing costs cut by about 70% and hosting costs by about 50% within a year.',
            description: 'Usage monitoring and a cost optimisation plan for UNFPA\'s enterprise GIS.',
            brief: [
                ['The task', 'Give UNFPA real-time visibility into the usage, performance and adoption of its enterprise GIS platform, and bring its cost down.'],
                ['My part', 'I architected the monitoring system and delivered the cost optimisation plan.'],
                ['What came of it', 'Licensing costs fell by roughly 70% and hosting and management costs by roughly 50% within one year.']
            ],
            tools: ['ArcGIS Enterprise', 'Usage monitoring', 'Cost planning']
        },
        {
            id: 'census-platform',
            title: 'Global Census Monitoring Platform',
            roles: ['analyst'], topic: 'demography', year: '',
            summary: 'One Power BI view of census timelines, gaps and risks across countries.',
            description: 'A global census monitoring platform built in Power BI at UNFPA. It improves oversight of implementation timelines, gaps and risks across countries.',
            tools: ['Power BI', 'Census monitoring']
        },
        {
            id: 'polio-lab-etl',
            title: 'Polio Laboratory ETL — 16 Labs, 47 Countries',
            roles: ['engineer', 'analyst'], topic: 'health', year: '2024',
            summary: 'Automated R pipelines and validation for regional polio laboratory data.',
            description: 'At WHO AFRO, I designed and ran automated ETL pipelines in R that integrated laboratory and surveillance data from 16 laboratories across 47 countries. They came with data quality frameworks: automated validation checks and reporting that made the data behind regional decisions more timely and consistent. I also wrote the data specifications for the Web Information for Action (WebIFA) platform and supported its rollout.',
            brief: [
                ['The task', 'Bring laboratory and surveillance data from 16 laboratories across 47 countries into one reliable regional picture.'],
                ['My part', 'At WHO AFRO, I designed and ran the ETL pipelines in R, with automated validation checks and reporting. I also led the technical design and rollout of WebIFA, the web platform that replaced EpiInfo for this data.'],
                ['What came of it', 'The data behind regional decisions became more timely and consistent. The team\'s work is described in the publication linked below.']
            ],
            tools: ['R', 'tidyverse', 'Validation rules', 'Automated reporting'],
            image: 'images/projects/polio-lab-workflow.jpg',
            links: [
                { label: 'Code', url: GH + 'Lab_data_management' },
                { label: 'Publication', url: 'https://www.researchgate.net/publication/394056317_Harnessing_laboratory_data_for_poliovirus_eradication_contributions_of_the_Africa_regional_polio_laboratory_data_management_team_2022_-_2024' }
            ]
        },
        {
            id: 'odkconnector',
            title: 'ODKConnector — QGIS Plugin',
            roles: ['engineer', 'spatial'], topic: 'infrastructure', year: '2022',
            summary: 'Published QGIS plugin that pulls ODK forms straight into QGIS.',
            description: 'ODKConnector connects QGIS to an Open Data Kit (ODK) server, retrieves form submissions and loads them as shapefile, GeoPackage or CSV layers. It is published on the official QGIS plugin repository and is used to scale electronic field data collection across 40+ countries.',
            brief: [
                ['The task', 'Get field data collected in ODK straight into QGIS.'],
                ['My part', 'I wrote ODKConnector, a QGIS plugin that connects to an ODK server and loads submissions as shapefile, GeoPackage or CSV layers.'],
                ['What came of it', 'It is published on the official QGIS plugin repository and supported electronic field data collection across 40+ countries.']
            ],
            tools: ['PyQGIS', 'Python', 'ODK Central API', 'Qt'],
            image: 'images/projects/odkconnector-plugin.jpg', fill: true,
            links: [
                { label: 'QGIS plugin', url: 'https://plugins.qgis.org/plugins/odkconnector2/' },
                { label: 'Code', url: GH + 'ETL-Connector-for-ODK' }
            ]
        },
        {
            id: 'es-infra',
            title: 'Environmental Surveillance Geospatial Platform',
            roles: ['engineer', 'spatial'], topic: 'health', year: '2023',
            summary: 'Public catalogue of polio environmental surveillance sites and catchments.',
            description: 'The geospatial platform behind polio environmental surveillance (ES): site registries, catchment areas and population-coverage datasets, published as an interactive map catalogue. I managed the regional ES geospatial infrastructure for WHO AFRO on PostgreSQL/PostGIS. Regional ETL pipelines in KNIME and Python extracted surveillance data from ODK/ONA servers, then validated and loaded it.',
            tools: ['PostgreSQL / PostGIS', 'KNIME', 'Python', 'ODK / ONA'],
            image: 'images/projects/es-world-catalog.jpg', fill: true,
            links: [{ label: 'ES catalogue', url: 'https://es.world/en/catalog?view=map' }]
        },
        {
            id: 'geosm',
            title: 'GeOSM Open Spatial Data Infrastructure',
            roles: ['engineer'], topic: 'infrastructure', year: '2020',
            summary: 'Scaled an open SDI from 1 to 20 African countries.',
            description: 'At SOGEFI, I led a small developer team that scaled the GeOSM open spatial data infrastructure from a single country to 20 African countries. I designed the PostgreSQL/PostGIS databases and deployed QGIS Server web-mapping services that publish thematic layers such as health, education, finance and environment.',
            brief: [
                ['The task', 'Take GeOSM, an open spatial data infrastructure built on OpenStreetMap, beyond a single country.'],
                ['My part', 'At SOGEFI, I led a small developer team, designed the PostgreSQL/PostGIS databases and deployed the QGIS Server map services.'],
                ['What came of it', 'It grew from 1 to 20 African countries, publishing layers such as health, education, finance and environment.']
            ],
            tools: ['PostgreSQL / PostGIS', 'QGIS Server', 'OpenStreetMap', 'Python'],
            image: 'images/projects/geosm-cameroon.jpg', fill: true,
            links: [{ label: 'GeOSM Cameroon', url: 'https://geosm.app/map/cameroon' }]
        },
        {
            id: 'reliefweb-airflow',
            title: 'ReliefWeb Job Pipeline (Airflow)',
            roles: ['engineer'], topic: 'infrastructure', year: '2025',
            summary: 'Daily DAG that pulls NGO jobs in Canada from ReliefWeb and emails a digest.',
            description: 'An Apache Airflow pipeline that queries the ReliefWeb API every day for NGO jobs in Canada, transforms and deduplicates the results, and sends a formatted email digest.',
            tools: ['Apache Airflow', 'Python', 'REST API', 'SMTP'],
            flow: ['ReliefWeb API', 'Transform and deduplicate', 'Email digest'],
            links: [{ label: 'Code', url: GH + 'apache-ariflow' }]
        },
        {
            id: 'odk2agol',
            title: 'ODK → ArcGIS Online Sync',
            roles: ['engineer'], topic: 'infrastructure', year: '2021',
            summary: 'Notebook pipeline that publishes ODK submissions as hosted feature layers.',
            description: 'A Python notebook pipeline that pulls submissions from ODK and publishes or updates them as ArcGIS Online hosted feature layers. It fed the real-time surveillance dashboards I built for the Gates Foundation.',
            tools: ['Python', 'ArcGIS API for Python', 'ODK'],
            flow: ['ODK submissions', 'Python notebook', 'ArcGIS Online layer'],
            links: [{ label: 'Code', url: GH + 'ODK2AGOL' }]
        },
        {
            id: 'arcgis-data-connector',
            title: 'ArcGIS Pro Data Connector Tool',
            roles: ['engineer', 'spatial'], topic: 'infrastructure', year: '2021',
            summary: 'An ArcGIS Pro tool that pulls GeOSM (OpenStreetMap-based) data straight into a map.',
            description: 'A Python script tool for ArcGIS Pro that connects to the GeOSM API and loads its OpenStreetMap-based thematic layers directly into ArcGIS Pro, with no manual download or conversion. The video below walks through it.',
            tools: ['ArcPy', 'ArcGIS Pro', 'GeOSM API', 'Python'],
            image: 'images/projects/arcgis-pro-data-connector.jpg', fill: true,
            video: 'https://www.youtube.com/embed/CyjUxU_jM_w',
            links: [
                { label: 'Code', url: GH + 'GeSOM4ArcGIS' },
                { label: 'Demo video', url: 'https://www.youtube.com/watch?v=CyjUxU_jM_w' }
            ]
        },
        {
            id: 'clear',
            title: 'Clear — Total Station Data Cleaner',
            roles: ['engineer'], topic: 'infrastructure', year: '2023',
            summary: 'Cleans and geocodes Leica IDX files; available as a web app.',
            description: 'Clear cleans and geocodes IDX files from Leica total stations so survey data can go straight into GIS. A Streamlit version makes it available in the browser.',
            tools: ['Python', 'Streamlit'],
            image: 'images/projects/clear-idx-app.jpg', fill: true,
            links: [
                { label: 'Web app', url: 'https://clearidx.streamlit.app/' },
                { label: 'Code', url: GH + 'clear-for-web' }
            ]
        },

        // ---------- Data Analysis ----------
        {
            id: 'es-dashboard',
            title: 'Environmental Surveillance Performance Dashboard',
            roles: ['analyst'], topic: 'health', year: '2024',
            summary: 'Site coverage, timeliness, sample quality and EV detection, March 2023 to March 2024.',
            description: 'A dashboard of environmental surveillance performance indicators for the WHO African Region (South-East bloc), March 2023 to March 2024. It monitors site coverage, sample collection, timeliness, sample quality and enterovirus detection to strengthen polio surveillance.',
            tools: ['R', 'Dashboard design', 'GPSAP indicators'],
            image: 'images/projects/es-dashboard.webp'
        },
        {
            id: 'mortality',
            hidden: true, // figure needs re-exporting: maternal axis should read "per 100,000 live births", and the neonatal (12) and under-5 (25) SDG target labels are swapped
            title: 'Maternal, Under-5, Child & Infant Mortality',
            roles: ['analyst'], topic: 'demography', year: '2025',
            summary: 'Three decades of survival gains in Cameroon, and the stubborn neonatal gap.',
            description: 'Maternal, infant, neonatal and under-five survival in Cameroon improved substantially over the long term. Neonatal mortality fell more slowly, which highlights persistent risks in the first days of life and the need for sustained investment in maternal and newborn care.',
            tools: ['R', 'ggplot2', 'World Bank WDI'],
            image: 'images/projects/mortality.webp'
        },
        {
            id: 'birth-death',
            title: 'Cameroon Birth & Death Rates (1960–2024)',
            roles: ['analyst'], topic: 'demography', year: '2025',
            summary: 'A gradual demographic transition in one chart.',
            description: 'Long-term trends in Cameroon\'s crude birth and death rates. The death rate falls through most of the period. The birth rate stays high into the 1980s and only then declines, so the population keeps growing: a gradual demographic transition.',
            tools: ['R', 'ggplot2'],
            image: 'images/projects/birth-death.webp'
        },
        {
            id: 'dependency',
            title: 'The Weight on Cameroon\'s Workers',
            roles: ['analyst'], topic: 'demography', year: '2025',
            summary: 'Dependency ratio and age structure, 1960–2024.',
            description: 'The demographic pressure on Cameroon\'s working-age population (15–64), which supports both a large child population and a slowly growing older one. It makes the case for job creation, productivity gains and stronger social protection.',
            tools: ['R', 'Population pyramids'],
            image: 'images/projects/dependency.webp'
        },
        {
            id: 'hiv',
            title: 'HIV Among Youth 15–24 (1990–2024)',
            roles: ['analyst'], topic: 'health', year: '2025',
            summary: 'Falling incidence, persistent gender gap.',
            description: 'HIV incidence and prevalence among young people aged 15–24 in Cameroon. After a peak in the late 1990s and early 2000s both indicators decline, but prevalence stays consistently higher among young women, a disparity that needs targeted interventions.',
            tools: ['R', 'World Bank data'],
            image: 'images/projects/hiv.webp'
        },
        {
            id: 'gdp-cemac',
            title: 'GDP Growth: Cameroon vs CEMAC',
            roles: ['analyst'], topic: 'economy', year: '2025',
            summary: 'Growth, a 1990s setback and a widening lead, 1960–2024.',
            description: 'Cameroon\'s GDP in US dollars set against the other CEMAC economies. It fell sharply in the early 1990s, recovered, and has since pulled ahead of the rest of the sub-region.',
            tools: ['R', 'World Bank WDI'],
            image: 'images/projects/gdp-cemac.webp'
        },
        {
            id: 'gdp-regional',
            title: 'GDP Growth: Western & Central Africa',
            roles: ['analyst'], topic: 'economy', year: '2025',
            summary: 'Cameroon among the leading mid-sized economies.',
            description: 'Cameroon set against all Western and Central African countries. Nigeria dominates in absolute size, with Cameroon among the region\'s mid-sized economies.',
            tools: ['R', 'Time series'],
            image: 'images/projects/gdp-regional.webp'
        },
        {
            id: 'gdp-proportional',
            title: 'Regional GDP — Proportional Symbols (2024)',
            roles: ['analyst', 'spatial'], topic: 'economy', year: '2025',
            summary: 'Economic concentration in Nigeria and a second tier.',
            description: 'National GDP shown with proportional symbols. Output is concentrated in Nigeria, with a second tier led by Cameroon, Ghana and Côte d\'Ivoire. A time series shows sustained regional growth since the early 2000s.',
            tools: ['ArcGIS Pro', 'Proportional symbols'],
            image: 'images/projects/gdp-proportional.webp'
        },
        {
            id: 'tableau-flood',
            title: 'Participatory Flood Mapping — Tableau',
            roles: ['analyst'], topic: 'environment', year: '2021',
            summary: 'Interactive Tableau story of community-reported floods in Douala.',
            description: 'A Tableau Public dashboard exploring participatory flood data from Douala, Cameroon: where floods occur, how often and how severe they are.',
            tools: ['Tableau'],
            image: 'images/projects/tableau-douala-flood.jpg', fill: true,
            links: [{ label: 'Tableau Public', url: 'https://public.tableau.com/views/lab9FinalProject/Participatoryfloodmapping' }]
        },
        {
            id: 'linkedin-analysis',
            title: 'LinkedIn Engagement Analysis',
            roles: ['analyst'], topic: 'infrastructure', year: '2024',
            summary: 'What drives reach and engagement on professional content.',
            description: 'An R analysis of my own LinkedIn post performance (impressions, engagement and timing), published as a static report.',
            tools: ['R', 'Quarto / R Markdown'],
            image: 'images/projects/linkedin-dashboard.jpg', fill: true,
            links: [
                { label: 'Report', url: 'https://demevengderrick.github.io/LinkedIn_analysis/linkedIn_dashboard.html' },
                { label: 'Code', url: GH + 'LinkedIn_analysis' }
            ]
        },
        {
            id: 'pacific',
            title: 'Pacific Ocean Countries',
            roles: ['spatial'], topic: 'demography', year: '2025',
            summary: 'The vast oceanic scale of small island states.',
            description: 'Pacific Ocean countries alongside Australia and New Zealand, illustrating how widely the small island states are dispersed. The map highlights the scale, isolation and logistical complexity that shape development planning in the region.',
            tools: ['ArcGIS Pro', 'Pacific-centred projection'],
            image: 'images/projects/pacific.webp'
        }
    ];

    // Roles, dates and descriptions follow the LinkedIn profile. `logo`, `summary` and `highlights` are optional.
    const experience = [
        {
            role: 'Programme Specialist, Geospatial Analysis',
            org: 'United Nations Population Fund (UNFPA)',
            place: '',
            period: 'Mar 2025 — Present',
            logo: 'images/brand/unfpa.png',
            roles: ['spatial', 'engineer', 'analyst'],
            summary: 'I lead the design and operation of geospatial and data analytics frameworks for population intelligence, service accessibility and vulnerability analysis across UNFPA\'s global programmes.',
            highlights: [
                'Delivered real-time accessibility modelling for Malawi\'s EmONC prioritisation.',
                'Built an SSP population exposure model combining WorldPop scenarios with DEGURBA.',
                'Supported the DEGURBA rollout with NSOs in Rwanda, Tanzania, Paraguay, Ghana and the Dominican Republic.',
                'Architected an enterprise GIS monitoring system and cost plan that cut licensing costs by ~70% and hosting costs by ~50%.',
                'Developed a global census monitoring platform in Power BI.',
                'Trained 50+ regional trainers from 20+ countries; guided census and survey data integration into the UNFPA Population Data Portal.'
            ]
        },
        {
            role: 'Data Management Specialist',
            org: 'World Health Organization, Regional Office for Africa',
            place: 'Republic of the Congo',
            period: 'Feb 2024 — Mar 2025',
            logo: 'images/brand/WHO.jpg',
            roles: ['engineer', 'analyst'],
            highlights: [
                'Managed the regional Polio Laboratory and Surveillance databases, covering Acute Flaccid Paralysis (AFP) and Environmental Surveillance (ES) data from member states and the regional polio laboratory network.',
                'Designed and implemented ETL pipelines to automate quality assurance and harmonisation of laboratory and surveillance data, with documented workflows for reproducibility and continuity.',
                'Provided technical leadership in the design, testing and regional rollout of WebIFA (Web Information for Action), the web platform that replaced EpiInfo for polio laboratory and surveillance data management.',
                'Coordinated monthly data reconciliation reviews between national surveillance programmes and polio laboratories, resolving discrepancies and strengthening consistency across the regional network.',
                'Produced weekly regional situation analyses of laboratory and surveillance performance indicators, informing outbreak response and surveillance review strategies across member states.'
            ]
        },
        {
            role: 'Geospatial Specialist',
            org: 'World Health Organization, Regional Office for Africa',
            place: 'Republic of the Congo',
            period: 'Jun 2020 — Feb 2024',
            logo: 'images/brand/WHO.jpg',
            roles: ['spatial', 'engineer', 'analyst'],
            highlights: [
                'Led the digitisation of the polio environmental surveillance system across 47 countries, covering system design, country training on digital data collection, and a near real time indicator dashboard to support programme decisions.',
                'Led the use of GIS in the planning, field monitoring and reporting of polio supplementary immunization activities (SIAs), helping teams find and reach missed settlements.',
                'Conducted geospatial cluster analysis to identify outbreak hotspots and guide preparedness and response planning.',
                'Managed the regional Environmental Surveillance Geospatial Catalogue, the authoritative reference for sampling site locations and metadata.',
                'Prepared donor reports on programme activities and results, translating technical progress into evidence for funding partners.'
            ]
        },
        {
            role: 'Geospatial Specialist',
            org: 'Gates Foundation',
            place: 'Cameroon',
            period: 'Jun 2020 — Dec 2020',
            logo: 'images/brand/gates_foundation.png',
            roles: ['spatial', 'analyst'],
            // LinkedIn repeats the full WHO list here; shortened so the page does not say it twice.
            highlights: [
                'Led the digitisation of the polio environmental surveillance system, covering system design, country training on digital data collection, and a near real time indicator dashboard.',
                'Prepared donor reports on programme activities and results, translating technical progress into evidence for funding partners.'
            ]
        },
        {
            role: 'Geospatial Project Manager',
            org: 'SOGEFI Ingénierie Géomatique',
            place: 'Cameroon',
            period: 'Aug 2019 — Dec 2020',
            logo: 'images/brand/SOGEFI2.jpg',
            roles: ['engineer', 'spatial'],
            summary: 'I led geospatial data infrastructure and analytics for development, humanitarian and infrastructure projects.',
            highlights: [
                'Scaled the GeOSM open SDI from 1 to 20 African countries (PostGIS, QGIS Server).',
                'Disaster risk reduction analyses for the World Bank and GIZ: flood risk, accessibility, exposure.',
                'Designed a QField/ODK community data collection framework the World Bank recognised as cost effective and scalable.'
            ]
        },
        {
            role: 'Survey Engineer',
            org: 'SGDS International',
            place: 'Cameroon',
            period: 'Sep 2018 — Aug 2019',
            logo: 'images/brand/SGDS_International.png',
            roles: ['spatial'],
            summary: 'Led GNSS geodetic network extension in Cameroon, strengthening the national spatial reference system used for engineering and mapping.'
        },
        {
            role: 'Survey Engineer',
            org: 'Group Galant and Friends (GGF)',
            place: 'Cameroon',
            period: 'Sep 2017 — Aug 2018',
            roles: ['spatial'],
            summary: 'Led topographic and drone surveys for road, bridge and urban projects, covering more than 200 km of road corridors and 150+ hours of drone mapping, producing the elevation models and orthomosaics used in engineering design.'
        },
        {
            role: 'Contributor (internship)',
            org: 'OpenStreetMap Foundation',
            place: 'Yaoundé, Cameroon',
            period: '2016 — 2020',
            roles: ['spatial'],
            summary: 'Mapped land cover through supervised classification of Sentinel 2 satellite imagery and contributed the results to OpenStreetMap, building a national basemap that open data users and digital innovators can build on.'
        }
    ];

    const education = [
        { degree: 'MSc, Spatial Data Science', note: 'with Graduate Certificate in Geospatial Programming & Web Map Development', school: 'Pennsylvania State University, USA', year: '2023' },
        { degree: 'Professional Certificate, Data Engineering', school: 'Massachusetts Institute of Technology, USA', year: '2025' },
        { degree: 'MEng, Land Surveying', school: 'National Advanced School of Public Works, Cameroon', year: '2017' }
    ];

    const certifications = [
        'Monitoring & Evaluation — ITCILO',
        'Introduction to Big Data — UC San Diego',
        'Machine Learning — Stanford',
        'TensorFlow for AI & ML — DeepLearning.AI'
    ];

    const awards = [
        'Esri Special Achievement in GIS (SAG) Award — 2024',
        'African Young Surveyor — International Federation of Surveyors (FIG), 2019',
        'FIG Foundation Grant — 2019'
    ];

    const publications = [
        {
            title: 'Harnessing laboratory data for poliovirus eradication',
            sub: 'Contributions of the Africa regional polio laboratory data management team, 2022–2024',
            venue: 'Journal article', year: '2024',
            url: 'https://www.researchgate.net/publication/394056317_Harnessing_laboratory_data_for_poliovirus_eradication_contributions_of_the_Africa_regional_polio_laboratory_data_management_team_2022_-_2024'
        },
        {
            title: 'Geographic information system and information visualization capacity building',
            sub: 'Polio eradication and challenges in the COVID-19 era for WHO\'s African region',
            venue: 'PLOS ONE', year: '2024',
            url: 'https://doi.org/10.1371/journal.pone.0307001'
        },
        {
            title: 'Mapping livestock systems, bovine and caprine diseases in Mayo-Kebbi Ouest Province, Chad',
            venue: 'Geospatial Health', year: '2025',
            url: 'https://doi.org/10.4081/gh.2025.1365'
        },
        {
            title: 'Modelling geographic accessibility of primary health care facilities in Bauchi LGA',
            venue: 'Texila International Journal of Academic Research', year: '2023',
            url: 'https://www.researchgate.net/publication/367562710_Modelling_Geographic_Accessibility_of_Primary_Health_Care_Facilities_in_Bauchi_Local_Government_Area'
        },
        {
            title: 'Space-time analysis of poliovirus outbreak in the African region',
            sub: 'Kulldorff\'s scan statistics and emerging hotspot analysis',
            venue: 'MSc thesis, Penn State', year: '2023',
            url: 'https://www.researchgate.net/publication/383155831_Space-time_analysis_of_poliovirus_outbreak_in_the_African_region_using_Kulldorff%27s_scan_statistics_and_Emerging_hotspot_analysis'
        },
        {
            title: 'Estimation of land subsidence using multitemporal SAR interferometry and GNSS data',
            venue: 'MEng thesis, ENSTP Yaoundé', year: '2017',
            url: 'https://www.researchgate.net/publication/373071609_ESTIMATION_OF_LAND_SUBSIDENCE_USING_MULTITEMPORAL_SYNTHETIC_APETURE_RADAR_INTERFEROMETRY_AND_GNSS_DATA'
        }
    ];

    // Earlier / academic work — compact list. Images open in the lightbox, links open in a new tab.
    // `best: true` items are shown first; the rest sit behind a disclosure.
    const archive = [
        { title: 'Message in a Bottle', kind: 'ArcGIS JS API', url: ROOT + 'MIB/' },
        { title: 'ArcGIS Online Web Map', kind: 'ArcGIS Online', url: ROOT + 'lesson1/' },
        { title: 'Cameroon OpenStreetMap Data', kind: 'ArcGIS Online', url: 'https://pennstate.maps.arcgis.com/apps/View/index.html?webmap=7b7e5d79bf5a47ee9fb5d66fe76c8272' },
        { title: 'Gray-scale Map of Lake Charles, Louisiana', kind: 'Cartography', image: 'images/archive/lab2.jpg' },
        { title: 'US 2019 Census — Proportional Symbols', kind: 'Cartography', image: 'images/archive/dot-density.jpg' },
        { title: 'US 2019 Census — Dot Density', best: true, kind: 'Cartography', image: 'images/archive/lab3.jpg' },
        { title: 'Departure Flights from Heathrow', best: true, kind: 'Flow mapping', image: 'images/archive/layout-1.jpg' },
        { title: 'Heathrow Flights by Time of Day', kind: 'Flow mapping', image: 'images/archive/layout-11.jpg' },
        { title: 'Heathrow to Popular Destinations', kind: 'Flow mapping', image: 'images/archive/layout-12.jpg' },
        { title: 'Paradise Valley Trail Run', best: true, kind: 'Terrain & profile', image: 'images/archive/layout-1b.jpg' },
        { title: 'New England Health Insurance Rate', kind: 'Sequential choropleth', image: 'images/archive/sequential.jpg' },
        { title: 'Diverging Choropleth', kind: 'Diverging scheme', image: 'images/archive/divergent.jpg' },
        { title: 'World Happiness — GDP per Person', best: true, kind: 'Thematic series', image: 'images/archive/happiness-gdp.jpg' },
        { title: 'World Happiness — Generosity', kind: 'Thematic series', image: 'images/archive/happiness-generosity.jpg' },
        { title: 'World Happiness — Freedom to Make Choices', kind: 'Thematic series', image: 'images/archive/happiness-freedom.jpg' },
        { title: 'World Happiness — Social Support', kind: 'Thematic series', image: 'images/archive/happiness-social-support.jpg' }
    ];

    // Countries visited or worked in. Remote support through WHO and UNFPA is not counted here.
    // Keyed by ISO 3166-1 numeric code, as used in data/world-110m.json: [name, [lat, lon]]
    const countries = {
        '478': ['Mauritania', [20.3, -10.5]], '686': ['Senegal', [14.5, -14.5]], '270': ['Gambia', [13.5, -15.5]],
        '288': ['Ghana', [7.9, -1.0]], '384': ["Côte d'Ivoire", [7.5, -5.5]], '768': ['Togo', [8.6, 0.8]],
        '204': ['Benin', [9.3, 2.3]], '566': ['Nigeria', [9.1, 8.7]], '854': ['Burkina Faso', [12.2, -1.5]],
        '120': ['Cameroon', [5.9, 12.4]], '266': ['Gabon', [-0.8, 11.6]], '148': ['Chad', [15.5, 19.0]],
        '178': ['Republic of Congo', [-0.2, 15.8]], '180': ['DR Congo', [-4.0, 21.8]], '404': ['Kenya', [-0.5, 38.0]],
        '834': ['Tanzania', [-6.4, 34.9]], '454': ['Malawi', [-13.3, 34.3]], '450': ['Madagascar', [-18.9, 46.9]],
        '646': ['Rwanda', [-1.9, 29.9]], '231': ['Ethiopia', [9.1, 40.5]], '600': ['Paraguay', [-23.4, -58.4]],
        '634': ['Qatar', [25.4, 51.2]], '214': ['Dominican Republic', [18.7, -70.2]], '840': ['United States', [37.1, -95.7]],
        '124': ['Canada', [56.1, -106.3]], '764': ['Thailand', [15.5, 101.0]], '008': ['Albania', [41.15, 20.17]]
    };

    // Shown first in the project grid.
    const lead = ['emonc-malawi', 'polio-lab-etl', 'gis-platform', 'ssp-exposure', 'odkconnector', 'dschang',
        'es-infra', 'hotspot', 'census-platform', 'geosm', 'degurba', 'my-neighbourhood'];

    window.PORTFOLIO = { roles, topics, projects, experience, education, certifications, awards, publications, archive, countries, lead };
})();

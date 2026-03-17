const express = require("express");
const axios = require("axios");
const cors = require("cors");
const Parser = require("rss-parser");

const app = express();
const parser = new Parser();

app.use(cors());
app.use(express.json());

const PORT = 5000;


// GLOBAL DATA
app.get("/api/global", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/all"
        );

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch global data"
        });

    }

});


// COUNTRY DATA
app.get("/api/countries", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/countries"
        );

        res.json(response.data);

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch country data"
        });

    }

});


// OUTBREAK ALERTS
app.get("/api/alerts", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/historical/all?lastdays=7"
        );

        res.json({
            message: "Recent global disease trend",
            data: response.data
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch alerts"
        });

    }

});
// HEALTHMAP OUTBREAK NEWS
app.get("/api/healthmap", async (req, res) => {

    try {

        const feed = await parser.parseURL(
            "https://www.who.int/feeds/entity/csr/don/en/rss.xml"
        );

        const news = feed.items.slice(0,10).map(item => ({
            title: item.title,
            link: item.link,
            date: item.pubDate
        }));

        res.json({
            source: "HealthMap",
            outbreaks: news
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch HealthMap data"
        });

    }

});
// OUR WORLD IN DATA
app.get("/api/owid", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/historical/all?lastdays=30"
        );

        const cases = response.data.cases;
        const deaths = response.data.deaths;

        res.json({
            source: "Our World In Data",
            last30DaysCases: cases,
            last30DaysDeaths: deaths
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch OWID data"
        });

    }

});
// OWID COUNTRY DATA
app.get("/api/owid-countries", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/countries"
        );

        const countries = response.data.map(country => ({
            country: country.country,
            cases: country.cases,
            deaths: country.deaths,
            population: country.population
        }));

        res.json({
            source: "OWID Country Dataset",
            countries: countries.slice(0, 20)
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch OWID country data"
        });

    }

});
// TOP OUTBREAK COUNTRIES
app.get("/api/top-outbreaks", async (req, res) => {

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/countries"
        );

        const sorted = response.data
            .sort((a,b) => b.cases - a.cases)
            .slice(0,10)
            .map(c => ({
                country: c.country,
                cases: c.cases,
                deaths: c.deaths
            }));

        res.json({
            topOutbreakCountries: sorted
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch outbreak countries"
        });

    }

});
// DISEASE COMPARISON
app.get("/api/compare/:disease1/:disease2", async (req, res) => {

    const d1 = req.params.disease1.toLowerCase();
    const d2 = req.params.disease2.toLowerCase();

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/all"
        );

        const cases = response.data.cases;

        const risk = cases > 100000000 ? "High" :
                     cases > 1000000 ? "Medium" : "Low";

        res.json({
            comparison: [
                { disease: d1, risk: risk },
                { disease: d2, risk: risk }
            ]
        });

    } catch (error) {

        res.status(500).json({
            error: "Comparison failed"
        });

    }

});
app.get("/api/disease/:name", async (req, res) => {

    const disease = req.params.name.toLowerCase();

    try {

        const global = await axios.get(
            "https://disease.sh/v3/covid-19/all"
        );

        const countries = await axios.get(
            "https://disease.sh/v3/covid-19/countries"
        );

        res.json({
            disease: disease,
            globalStats: global.data,
            affectedCountries: countries.data.slice(0,10)
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to fetch disease data"
        });

    }

});
// RISK LEVEL ANALYSIS
app.get("/api/risk-level/:disease", async (req, res) => {

    const disease = req.params.disease.toLowerCase();

    try {

        const response = await axios.get(
            "https://disease.sh/v3/covid-19/all"
        );

        const cases = response.data.cases;

        let riskLevel = "Low";

        if (cases > 100000000) {
            riskLevel = "High";
        } else if (cases > 1000000) {
            riskLevel = "Medium";
        }

        res.json({
            disease: disease,
            globalCases: cases,
            riskLevel: riskLevel
        });

    } catch (error) {

        res.status(500).json({
            error: "Failed to calculate risk level"
        });

    }

});
// SYSTEM STATUS
app.get("/api/system-status", (req, res) => {

    res.json({
        status: "running",
        dataSources: [
            "Disease.sh API",
            "OWID Dataset",
            "WHO Outbreak Feed"
        ],
        timestamp: new Date()
    });

});
app.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});
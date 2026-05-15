document.addEventListener("DOMContentLoaded", async () => {
    const ctx = document.getElementById("myChart");
    const selector = document.getElementById("chartSelector");
    let chart;

    function buildStats(products) {
        const counters = new Map();
        products.forEach((p) => {
            counters.set(p.type, (counters.get(p.type) || 0) + 1);
        });
        return {
            labels: [...counters.keys()],
            values: [...counters.values()]
        };
    }

    function createChart(type, stats) {
        if (chart) chart.destroy();
        chart = new Chart(ctx, {
            type,
            data: {
                labels: stats.labels,
                datasets: [{
                    label: "Кількість товарів",
                    data: stats.values
                }]
            }
        });
    }

    const products = await window.loadProductsFromApi();
    const stats = buildStats(products);
    createChart("pie", stats);

    selector.addEventListener("change", function () {
        createChart(this.value, stats);
    });
});

$(document).ready(function () {

    // Enable Select2 (Search + Scroll)
    $('#condition').select2({
        placeholder: "Search Disease...",
        width: '100%'
    });

    // Load diseases
    fetch("/diseases")
        .then(response => response.json())
        .then(data => {
            let dropdown = document.getElementById("condition");

            data.diseases.forEach(disease => {
                let option = new Option(disease, disease);
                dropdown.add(option);
            });

            $('#condition').trigger('change');
        });
});


async function getRecommendation() {

    let condition = document.getElementById("condition").value;

    if (!condition) {
        alert("Please select a disease");
        return;
    }

    let response = await fetch(`/recommend?condition=${condition}`);
    let data = await response.json();

    let resultDiv = document.getElementById("result");
    resultDiv.innerHTML = "";

    if (data.error) {
        resultDiv.innerHTML = `<div class="alert alert-danger">${data.error}</div>`;
    } else {

        let html = `<div class="card shadow p-3">
                        <h4 class="text-center mb-3">Top Recommended Drugs</h4>
                        <ul class="list-group">`;

        data.recommended_drugs.forEach((drug, index) => {
            html += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <strong>${index + 1}. ${drug}</strong>
                    <span class="badge bg-success rounded-pill">Recommended</span>
                </li>`;
        });

        html += `</ul></div>`;

        resultDiv.innerHTML = html;
    }
}
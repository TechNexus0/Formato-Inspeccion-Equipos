const externalItems = [
  "Carcasa y pintura",
  "Puertos",
  "Rodamientos",
  "Terminales, conectores",
  "Botones y mandos",
  "Pantalla e indicadores",
  "Accesorios",
];

const functionalItems = [
  "Cables y adaptadores",
  "Interruptores y fusibles",
  "Terminales o conectores",
  "Botones y mandos",
  "Pantalla e indicadores",
  "Alarmas visuales y sonoras",
  "Batería, cargador",
];

const options = ["B", "R", "M", "NA"];

function buildEvalTable(title, items, prefix) {
  const rowsHtml = items
    .map((label, idx) => {
      const name = `${prefix}_${idx}`;
      const cells = options
        .map(
          (opt) => `
          <td class="col-opt">
            <input type="radio" name="${name}" value="${opt}" aria-label="${label} - ${opt}" />
          </td>
        `,
        )
        .join("");

      return `
          <tr>
            <td class="col-detail">${label}</td>
            ${cells}
          </tr>
        `;
    })
    .join("");

  return `
        <table class="eval-table">
          <thead>
            <tr>
              <th colspan="5">${title}</th>
            </tr>
            <tr>
              <th class="col-detail">Detalle</th>
              <th>B</th>
              <th>R</th>
              <th>M</th>
              <th>NA</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      `;
}

document.getElementById("verificationContainer").innerHTML =
  buildEvalTable("INSPECCIÓN EXTERNA", externalItems, "ext") +
  buildEvalTable("PRUEBAS DE FUNCIONAMIENTO", functionalItems, "func");

function setupImagePreview(inputId, previewContainerId) {
  const input = document.getElementById(inputId);
  const container = document.getElementById(previewContainerId);
  let selectedFiles = [];

  function renderPreviews() {
    container.innerHTML = "";
    selectedFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const card = document.createElement("div");
        card.className = "preview-item";

        const img = document.createElement("img");
        img.src = e.target.result;
        img.alt = file.name;

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-remove-img no-pdf";
        removeBtn.textContent = "×";
        removeBtn.title = "Quitar imagen";
        removeBtn.addEventListener("click", () => {
          selectedFiles.splice(index, 1);
          renderPreviews();
        });

        card.appendChild(img);
        card.appendChild(removeBtn);
        container.appendChild(card);
      };
      reader.readAsDataURL(file);
    });
  }

  input.addEventListener("change", (e) => {
    const files = Array.from(e.target.files).filter((f) =>
      f.type.startsWith("image/"),
    );
    selectedFiles = selectedFiles.concat(files);
    input.value = "";
    renderPreviews();
  });

  return () => {
    selectedFiles = [];
    container.innerHTML = "";
    input.value = "";
  };
}

const clearActividades = setupImagePreview(
  "inputActividades",
  "previewActividades",
);
const clearDiagnostico = setupImagePreview(
  "inputDiagnostico",
  "previewDiagnostico",
);

function setStatus(msg, isOk = false) {
  const el = document.getElementById("statusMsg");
  el.textContent = msg;
  el.className = isOk ? "status-msg ok" : "status-msg";
}

function getPdfFileName() {
  const equipo = (document.getElementById("nombreEquipo").value || "Equipo")
    .trim()
    .replace(/[^\w\-]+/g, "_");
  const fecha = new Date().toISOString().slice(0, 10);
  return `MM-MT-FO-008_${equipo}_${fecha}.pdf`;
}

function getPdfOptions() {
  return {
    margin: [10, 8, 10, 8],
    filename: getPdfFileName(),
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      scrollY: 0,
    },
    jsPDF: { unit: "mm", format: "letter", orientation: "portrait" },
    pagebreak: { mode: ["avoid-all", "css", "legacy"] },
  };
}

document
  .getElementById("btnDownloadLocalPdf")
  .addEventListener("click", async () => {
    const form = document.getElementById("inspectionForm");
    try {
      setStatus("Generando PDF...");
      form.classList.add("exporting-pdf");
      await html2pdf().set(getPdfOptions()).from(form).save();
      setStatus("PDF descargado correctamente.", true);
    } catch (err) {
      setStatus("Error al generar el PDF: " + err.message);
    } finally {
      form.classList.remove("exporting-pdf");
    }
  });

document.getElementById("btnClearForm").addEventListener("click", () => {
  document.getElementById("inspectionForm").reset();
  clearActividades();
  clearDiagnostico();
  setStatus("Formulario limpiado.");
  setCurrentDocDate();
});
function setCurrentDocDate() {
  const docDateEl = document.getElementById("docDate");
  if (!docDateEl) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  docDateEl.textContent = `${year}-${month}-${day}`;
}

setCurrentDocDate();

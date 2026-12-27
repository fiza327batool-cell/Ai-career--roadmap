// hide menus and buttons when saving the roadmap as PDF
var printStyle = document.createElement("style");
printStyle.textContent = "@media print { header, footer, #resetBtn, #sidePanel { display: none !important; } main { padding-top: 0 !important; } html.dark-mode { filter: none !important; } * { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }";
document.head.appendChild(printStyle);

var pdfButton = document.createElement("button");
pdfButton.textContent = "Download PDF";
pdfButton.className = "inline-flex items-center px-7 py-3.5 rounded-full bg-primary text-on-primary font-label-md print:hidden";
pdfButton.onclick = function () {
  window.print();
};
document.getElementById("resetBtn").parentElement.appendChild(pdfButton);

var certButton = document.createElement("button");
certButton.textContent = "My Certificate";
certButton.className = pdfButton.className;
certButton.onclick = function () {
  window.location.href = "certificate.html";
};
pdfButton.parentElement.appendChild(certButton);

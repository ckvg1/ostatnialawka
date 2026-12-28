export function aktualizujLicznik(dataDocelowa, interwalId, mode = "matura") {
  const elementLicznika = document.getElementsByClassName("remaining-time")[0];
  if (!elementLicznika) return;

  const teraz = new Date().getTime();
  const cel =
    dataDocelowa instanceof Date ? dataDocelowa.getTime() : dataDocelowa;
  const roznica = cel - teraz;
  const isE8 = mode === "e8";

  if (roznica <= 0) {
    if (interwalId) clearInterval(interwalId);
    elementLicznika.textContent = isE8 ? "EGZAMIN TRWA!" : "MATURA TRWA!";
    return;
  }

  const dni = Math.floor(roznica / (1000 * 60 * 60 * 24));
  const godziny = Math.floor(
    (roznica % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  const minuty = Math.floor((roznica % (1000 * 60 * 60)) / (1000 * 60));
  const sekundy = Math.floor((roznica % (1000 * 60)) / 1000);

  const fmt = (n) => String(n).padStart(2, "0");

  elementLicznika.textContent = window.innerWidth <= 600
    ? `${isE8 ? "Egzamin" : "Matura"} za ${dni} dni`
    : `${isE8 ? "Do egzaminu" : "Do matury"}: ${dni}d ${fmt(godziny)}g ${fmt(minuty)}m ${fmt(sekundy)}s`;
}

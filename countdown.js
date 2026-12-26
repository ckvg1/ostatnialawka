export function aktualizujLicznik(dataDocelowa, interwalId) {
  const elementLicznika = document.getElementsByClassName("remaining-time")[0];

  const teraz = new Date().getTime();
  // Zabezpieczenie na wypadek przekazania obiektu Date zamiast liczby:
  const cel =
    dataDocelowa instanceof Date ? dataDocelowa.getTime() : dataDocelowa;
  const roznica = cel - teraz;

  if (roznica <= 0) {
    if (interwalId) clearInterval(interwalId);
    elementLicznika.textContent = "MATURA TRWA!";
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
    ? `Matura za ${dni} dni`
    : `Do matury: ${dni}d ${fmt(godziny)}g ${fmt(minuty)}m ${fmt(sekundy)}s`;
}

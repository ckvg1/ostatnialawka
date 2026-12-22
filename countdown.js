//Ten skrypcik tylko miło i ładnie liczy, ile czasu zostało do maturki :)
const dataDocelowa = new Date("2027-05-04T09:00:00").getTime();
const elementLicznika = document.getElementsByClassName("remaining-time")[0];

function aktualizujLicznik() {
  const teraz = new Date().getTime();
  const roznica = dataDocelowa - teraz;

  if (roznica <= 0) {
    clearInterval(interwal);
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

  elementLicznika.textContent = `Czas do matury: ${dni}d ${fmt(godziny)}g ${fmt(minuty)}m ${fmt(sekundy)}s`;
}

aktualizujLicznik();
const interwal = setInterval(aktualizujLicznik, 1000);

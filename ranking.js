const TIERS = [
  { max: 3, cls: "gold", name: "Kujony" },
  { max: 10, cls: "silver", name: "Prymusi" },
  { max: 20, cls: "bronze", name: "Naukowcy" },
  { max: 99, cls: "plain", name: "Ławkowicze" },
];

export function createRanking({ getSupabase, getUser, esc }) {
  let data = [];
  let period = "all";

  async function fetch() {
    const supabase = getSupabase();
    if (!supabase) return;
    try {
      const { data: rows, error } = await supabase.rpc("get_ranking", {
        period,
      });
      if (error) throw error;
      data = (rows || []).map((row) => ({
        uid: row.id,
        displayName: row.display_name,
        solvedCount: Number(row.solved_count) || 0,
        points: Number(row.points) || 0,
      }));
      render();
    } catch (error) {
      console.error("Błąd pobierania rankingu:", error);
    }
  }

  function render() {
    const box = document.getElementById("ranking-list");
    box.innerHTML = "";
    if (!data.length) {
      box.innerHTML =
        '<p class="empty">Nikt jeszcze nie zdobył punktów w tym okresie. Bądź pierwszy.</p>';
      return;
    }

    let last = null;
    data.forEach((player, index) => {
      const tierIndex = TIERS.findIndex((tier) => index < tier.max);
      const tier = TIERS[tierIndex];
      if (tier !== last) {
        last = tier;
        const from = (TIERS[tierIndex - 1]?.max || 0) + 1;
        const heading = document.createElement("div");
        heading.className = "tier " + tier.cls;
        heading.innerHTML = `${tier.name}<small>${tier.max >= 99 ? from + "+" : from === tier.max ? from : from + "–" + tier.max}</small>`;
        box.appendChild(heading);
      }
      const row = document.createElement("div");
      row.className =
        "rk " + tier.cls + (getUser() && player.uid === getUser().id ? " me" : "");
      row.innerHTML = `<b class="n">${index + 1}</b><span>${esc(player.displayName)}</span><small>zadania: ${player.solvedCount}</small><span class="pts">${player.points}</span>`;
      box.appendChild(row);
    });
  }

  function bindEvents() {
    document.querySelectorAll("#rank-tabs .tab").forEach((button) =>
      button.addEventListener("click", () => {
        period = button.dataset.p;
        document
          .querySelectorAll("#rank-tabs .tab")
          .forEach((tab) => tab.classList.toggle("on", tab === button));
        fetch();
      }),
    );
  }

  return { fetch, render, bindEvents };
}

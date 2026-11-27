
/* =========================================
   KATRO ANIME - ONLINE SEARCH
   Powered by Consumet API
========================================= */

(() => {
  "use strict";

  const API_BASE =
    "https://katro-consumet-api.onrender.com";

  const PROVIDER = "gogoanime";

  function initKatroSearch() {
    const input = document.getElementById("search");
    const localGrid = document.getElementById("animeGrid");

    if (!input || !localGrid) return;

    const section = document.createElement("section");
    section.id = "katroOnlineSearch";

    section.innerHTML = `
      <h2 class="title">نتائج البحث عبر الإنترنت</h2>
      <p id="katroSearchStatus" class="loading"></p>
      <div id="katroOnlineGrid" class="grid"></div>
    `;

    localGrid.parentElement.appendChild(section);

    const status =
      document.getElementById("katroSearchStatus");

    const grid =
      document.getElementById("katroOnlineGrid");

    section.style.display = "none";

    let timer;
    let controller;

    function createCard(item) {
      const card = document.createElement("div");
      card.className = "card";

      const image = document.createElement("img");
      image.className = "poster";
      image.loading = "lazy";
      image.alt = item.title || "Anime";

      image.src =
        item.image ||
        item.cover ||
        item.poster ||
        "";

      image.onerror = () => {
        image.style.display = "none";
      };

      const info = document.createElement("div");
      info.className = "card-info";

      const title = document.createElement("h3");
      title.textContent =
        item.title || item.name || "بدون عنوان";

      const details = document.createElement("p");

      details.textContent = [
        item.releaseDate,
        item.subOrDub,
        item.type
      ].filter(Boolean).join(" • ") || "Anime";

      info.appendChild(title);
      info.appendChild(details);

      card.appendChild(image);
      card.appendChild(info);

      return card;
    }

    async function searchOnline(query) {
      if (controller) {
        controller.abort();
      }

      controller = new AbortController();

      status.textContent = "جاري البحث...";
      grid.replaceChildren();

      try {
        const url =
          API_BASE +
          "/anime/" +
          PROVIDER +
          "/search/" +
          encodeURIComponent(query);

        const response = await fetch(url, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error("API Error: " + response.status);
        }

        const data = await response.json();

        if (input.value.trim() !== query) return;

        const results =
          Array.isArray(data.results)
            ? data.results
            : [];

        if (!results.length) {
          status.textContent = "لم يتم العثور على نتائج.";
          return;
        }

        results.slice(0, 24).forEach(item => {
          grid.appendChild(createCard(item));
        });

        status.textContent =
          "عدد النتائج: " + results.length;

      } catch (error) {
        if (error.name === "AbortError") return;

        status.textContent =
          "تعذر الاتصال بمصدر البحث. حاول مجددًا.";

        console.error("KATRO Search:", error);
      }
    }

    input.addEventListener("input", () => {
      clearTimeout(timer);

      const query = input.value.trim();

      if (query.length < 2) {
        section.style.display = "none";
        grid.replaceChildren();
        status.textContent = "";

        if (controller) controller.abort();

        return;
      }

      section.style.display = "block";

      timer = setTimeout(() => {
        searchOnline(query);
      }, 500);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",
      initKatroSearch
    );
  } else {
    initKatroSearch();
  }

})();

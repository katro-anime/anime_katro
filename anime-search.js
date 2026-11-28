
/* =========================================
   KATRO ANIME - V4 ENGINE SEARCH
   AniList + Kitsu
========================================= */

(() => {
  "use strict";

  const API_BASE =
    "https://katro-anime-engine.onrender.com";

  function initKatroSearch() {
    const input = document.getElementById("search");
    const localGrid = document.getElementById("animeGrid");

    if (!input || !localGrid) return;

    const section = document.createElement("section");
    section.id = "katroOnlineSearch";

    section.innerHTML = `
      <h2 class="title">نتائج البحث عبر KATRO Engine</h2>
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

    function getTitle(item) {
      if (typeof item.title === "string") {
        return item.title;
      }

      return (
        item.title?.english ||
        item.title?.romaji ||
        item.title?.userPreferred ||
        item.name ||
        "بدون عنوان"
      );
    }

    function getImage(item) {
      return (
        item.image ||
        item.cover ||
        item.poster ||
        item.coverImage?.extraLarge ||
        item.coverImage?.large ||
        ""
      );
    }

    function getYear(item) {
      return (
        item.year ||
        item.releaseYear ||
        item.startDate?.year ||
        ""
      );
    }

    function createCard(item) {
      const card = document.createElement("article");
      card.className = "card";

      const imageUrl = getImage(item);

      if (imageUrl) {
        const image = document.createElement("img");

        image.className = "poster";
        image.loading = "lazy";
        image.alt = getTitle(item);
        image.src = imageUrl;

        image.onerror = () => {
          image.style.display = "none";
        };

        card.appendChild(image);
      }

      const info = document.createElement("div");
      info.className = "card-info";

      const title = document.createElement("h3");
      title.textContent = getTitle(item);

      const details = document.createElement("p");

      details.textContent = [
        getYear(item),
        item.type || item.format || "",
        item.score ? "★ " + item.score : ""
      ].filter(Boolean).join(" • ");

      info.appendChild(title);
      info.appendChild(details);

      const sources = Array.isArray(item.sources)
        ? item.sources
        : [];

      if (sources.length) {
        const sourceLine = document.createElement("p");

        sourceLine.textContent =
          "المصدر: " + sources.join(" + ");

        sourceLine.style.color = "#38b5ff";
        sourceLine.style.marginTop = "7px";

        info.appendChild(sourceLine);
      }

      card.appendChild(info);

      return card;
    }

    async function searchOnline(query) {
      if (controller) {
        controller.abort();
      }

      controller = new AbortController();

      status.textContent =
        "جاري البحث في AniList وKitsu...";

      grid.replaceChildren();

      try {
        const url =
          API_BASE +
          "/search?q=" +
          encodeURIComponent(query);

        const response = await fetch(url, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(
            "Engine HTTP " + response.status
          );
        }

        const data = await response.json();

        if (input.value.trim() !== query) return;

        const results = Array.isArray(data.results)
          ? data.results
          : Array.isArray(data.data)
            ? data.data
            : [];

        if (!results.length) {
          status.textContent =
            "لم يتم العثور على نتائج.";

          return;
        }

        results.slice(0, 30).forEach(item => {
          grid.appendChild(createCard(item));
        });

        const successfulSources =
          Array.isArray(data.sourceStatuses)
            ? data.sourceStatuses
                .filter(source =>
                  source.ok && source.enabled
                )
                .map(source => source.source)
            : [];

        status.textContent =
          "عدد النتائج: " + results.length +
          (
            successfulSources.length
              ? " | المصادر: " +
                successfulSources.join("، ")
              : ""
          );

      } catch (error) {
        if (error.name === "AbortError") return;

        console.error(
          "KATRO Engine Search:",
          error
        );

        status.textContent =
          "تعذر الاتصال بمحرك KATRO. حاول مجددًا.";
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
      }, 450);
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

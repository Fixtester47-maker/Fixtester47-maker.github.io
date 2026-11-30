// В поиске «е» и «ё» считаются одной буквой.
function normalizeSearch(text) {
    return text.toLowerCase().replaceAll("ё", "е").trim();
}

function setupJournal(feed) {
    const stories = Array.from(feed.querySelectorAll(".story"));
    const filterButtons = document.querySelectorAll(".filter");
    const searchInput = document.querySelector("#search");
    const feedStatus = document.querySelector("#feed-status");
    const noResults = document.querySelector("#no-results");
    const resetFiltersButton = document.querySelector("#reset-filters");
    const pagination = document.querySelector("#pagination");
    const pageLabel = document.querySelector("#page-label");
    const previousPage = document.querySelector("#previous-page");
    const nextPage = document.querySelector("#next-page");

    const storiesPerPage = 4;
    let activeCategory = "all";
    let currentPage = 1;

    function updateFeed() {
        const query = normalizeSearch(searchInput.value);
        const matchingStories = stories.filter(function (story) {
            const sameCategory = activeCategory === "all" || story.dataset.category === activeCategory;
            const title = story.querySelector(".story-title").textContent;
            const excerpt = story.querySelector(".story-excerpt").textContent;
            return sameCategory && normalizeSearch(`${title} ${excerpt}`).includes(query);
        });

        // Сначала фильтруем материалы, затем выбираем нужную страницу.
        const pageCount = Math.max(1, Math.ceil(matchingStories.length / storiesPerPage));
        const firstIndex = (currentPage - 1) * storiesPerPage;
        const visibleStories = matchingStories.slice(firstIndex, firstIndex + storiesPerPage);
        stories.forEach(function (story) {
            story.hidden = !visibleStories.includes(story);
        });

        filterButtons.forEach(function (button) {
            button.setAttribute("aria-pressed", button.dataset.category === activeCategory);
        });

        noResults.hidden = matchingStories.length > 0;
        feedStatus.textContent = matchingStories.length
            ? `Показано ${visibleStories.length} из ${matchingStories.length}`
            : "Ничего не найдено.";
        pagination.hidden = pageCount === 1;
        pageLabel.textContent = `${currentPage} / ${pageCount}`;
        previousPage.disabled = currentPage === 1;
        nextPage.disabled = currentPage === pageCount;
    }

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            activeCategory = button.dataset.category;
            currentPage = 1;
            updateFeed();
        });
    });

    searchInput.addEventListener("input", function () {
        currentPage = 1;
        updateFeed();
    });

    resetFiltersButton.addEventListener("click", function () {
        activeCategory = "all";
        searchInput.value = "";
        currentPage = 1;
        updateFeed();
        searchInput.focus();
    });

    previousPage.addEventListener("click", function () {
        currentPage -= 1;
        updateFeed();
        feed.focus();
    });

    nextPage.addEventListener("click", function () {
        currentPage += 1;
        updateFeed();
        feed.focus();
    });

    const storyDialog = document.querySelector("#story-dialog");
    const dialogTitle = document.querySelector("#dialog-title");
    const dialogMeta = document.querySelector("#dialog-meta");
    const dialogPhoto = document.querySelector("#dialog-photo");
    const dialogCopy = document.querySelector("#dialog-copy");

    // Берём заголовок, фото и текст из той карточки, которую выбрал посетитель.
    feed.addEventListener("click", function (event) {
        const readButton = event.target.closest(".read-story");
        if (!readButton) return;

        const story = readButton.closest(".story");
        const meta = story.querySelector(".story-meta");
        const photo = story.querySelector(".story-photo").cloneNode(true);
        const copy = story.querySelector("template").content.cloneNode(true);

        dialogTitle.textContent = story.querySelector(".story-title").textContent;
        dialogMeta.replaceChildren(...Array.from(meta.children, function (item) {
            return item.cloneNode(true);
        }));
        dialogPhoto.replaceChildren(photo);
        dialogCopy.replaceChildren(copy);
        storyDialog.showModal();
    });

    document.querySelector("#close-story").addEventListener("click", function () {
        storyDialog.close();
    });

    updateFeed();
}

const feed = document.querySelector("#feed");
if (feed) setupJournal(feed);

function setupCatalog(form) {
    const cards = Array.from(document.querySelectorAll("#rug-grid .rug-card"));
    const search = form.elements.namedItem("query");
    const selects = Array.from(form.querySelectorAll("select"));
    const status = document.querySelector("#catalog-status");
    const resetButton = document.querySelector("#clear-catalog");

    // Ссылки с главной могут сразу выбрать комнату или размер.
    const parameters = new URLSearchParams(window.location.search);
    selects.forEach(function (select) {
        const value = parameters.get(select.name);
        if (Array.from(select.options).some(option => option.value === value)) select.value = value;
    });

    function updateCatalog() {
        const query = normalizeSearch(search.value);
        let visible = 0;
        cards.forEach(function (card) {
            const matchesFilters = selects.every(select => !select.value || select.value === card.dataset[select.name]);
            const title = card.querySelector("h2").textContent;
            const description = card.querySelector(".rug-description").textContent;
            const matchesSearch = normalizeSearch(`${title} ${description}`).includes(query);
            card.hidden = !(matchesFilters && matchesSearch);
            if (!card.hidden) visible += 1;
        });

        status.textContent = visible ? `Показано ${visible} из ${cards.length}` : "По этим фильтрам ничего не найдено.";
        resetButton.hidden = !search.value && selects.every(select => !select.value);
    }

    form.addEventListener("input", updateCatalog);
    form.addEventListener("submit", event => event.preventDefault());
    form.addEventListener("reset", function (event) {
        event.preventDefault();
        search.value = "";
        selects.forEach(select => { select.value = ""; });
        updateCatalog();
        search.focus();
    });
    updateCatalog();
}

const catalogFilters = document.querySelector("#catalog-filters");
if (catalogFilters) setupCatalog(catalogFilters);

const storeDialog = document.querySelector("#store-demo");
if (storeDialog) {
    document.querySelectorAll("[data-store-demo]").forEach(function (button) {
        button.addEventListener("click", () => storeDialog.showModal());
    });
    document.querySelector("#close-store-demo").addEventListener("click", () => storeDialog.close());
}

const url = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

const state = {
    query: "",
    category: "all"
};

let allRecipes = [];

//grabing input elements and UI controls 
const searchInput = document.getElementById("search-input");
const categoryFilter = document.getElementById("category-filter");
const resetButton = document.getElementById("reset-filters");
const resultsStatus = document.getElementById("results-status");
const recipeList = document.getElementById("recipe-list");


const findRecipesBtn = document.getElementById("find-recipes-btn");

if (findRecipesBtn && searchInput) {
    findRecipesBtn.addEventListener("click", () => {
        searchInput.scrollIntoView({ behavior: "smooth", block: "center" });
        searchInput.focus({ preventScroll: true });
    });
}

//converting raw TheMealDB meal objects into a local shape 
function normalizeMeal(meal){
    const ingredients = [];

    for (let i = 1; i <= 20; i++){
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim() !== ""){
            ingredients.push(ingredient.trim().toLowerCase());
        }
    }
    return {
        id: meal.idMeal,
        title: meal.strMeal,
        category: meal.strCategory || "Other",
        area: meal.strArea || "International",
        image: meal.strMealThumb,
        ingredients
    };
}

//select options from different categories in the loaded data 
function displayCategories(recipes){
    const uniqueCategories = [...new Set(recipes.map((recipe) => recipe.category))].sort();

    uniqueCategories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
}

//filter receipes based on current search query and selected category 
function getFilteredRecipes(){
    const normalizedQuery = state.query.trim().toLowerCase();

    return allRecipes.filter((recipe) => {
        if (state.category !== "all" && recipe.category !== state.category){
            return false;
        }
        
        if (normalizedQuery !== ""){
            const titleMatch = recipe.title.toLowerCase().includes(normalizedQuery);
            const ingredientMatch = recipe.ingredients.some((item) => item.includes(normalizedQuery));

            if (!titleMatch && !ingredientMatch){
                return false;
            }
        }

        return true;
    });
}

//translate dynamic list into #receipe-list 
function renderRecipes(recipes){
    recipeList.innerHTML = "";

    resultsStatus.textContent = "Showing " + recipes.length + " of " + allRecipes.length + " recipes";

    if (recipes.length === 0){
        recipeList.innerHTML = `
        <div class="empty-state">
            <p>No recipes matched your current filters. Try another ingredient or reset filters.</p>
            </div>`;
            return;
    }

    recipes.forEach((recipe) => {
        const card = document.createElement("article");
        card.className = "recipe-card";

        const previewIngredients = recipe.ingredients.slice(0, 5).join(", ");

        card.innerHTML = `
        <img src="${recipe.image}" alt="${recipe.title}" loading="lazy">
            <div class="recipe-card-body">
                <span class="recipe-meta">${recipe.category} · ${recipe.area}</span>
                <h3 class="recipe-card-title">${recipe.title}</h3>
                <p class="recipe-ingredients"><strong>Ingredients:</strong> ${previewIngredients}</p>
            </div>`;

            recipeList.appendChild(card);
    });
}

//connecting filtering logic, rendering logic, and network request together 
function updateView(){
    const filtered = getFilteredRecipes();
    renderRecipes(filtered);
}

async function loadRecipes() {
    try {
        const response = await fetch(url);
        if (!response.ok){
            throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        const meals = Array.isArray(data.meals) ? data.meals : [];

        allRecipes = meals.map(normalizeMeal);
        displayCategories(allRecipes);
        updateView();
    } catch (error){
        console.error("Failed to load recipes:", error);
        resultsStatus.textContent = "Could not load recipes from TheMealDB.";
        recipeList.innerHTML = `
            <div class="empty-state">
                <p>There was a problem fetching recipe data. Please refresh and try again.</p>
            </div>`;
    }
}

searchInput.addEventListener("input", event => {
    state.query = event.target.value;
    updateView();
});

categoryFilter.addEventListener("change", (event) => {
    state.category = event.target.value;
    updateView();
});

resetButton.addEventListener("click" , () => {
    state.query = "";
    state.category = "all";
    searchInput.value = "";
    categoryFilter.value = "all";
    updateView();
});

loadRecipes();

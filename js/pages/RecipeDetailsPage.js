function RecipeDetailsPage({ recipeId, favorites, toggleFavorite}){
    const [recipe, setRecipe] = React.useState(null);
    const [loading, setLoading] = React.useState(null);

    React.useEffect(() => {
        async function fetchDeatails() {
            setLoading(true);
            try {
                const data = await fetchJson(`${API_BASE}lookup.php?i=${encodeURIComponent(recipeId)}`);
                const meals = getMeals(data);
                setRecipe(prepareRecipe(meals[0]));
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }

        fetchDeatails()
    }, [recipeId]);

    if (loading) {
        return <PanLoader />
    }
    
    if(!recipe) {
        return (
            <div id="recipe-details-not-found">
                <p>Рецепт не знайдено або відсутнє підключення до мережі.</p>
                <a href="#/">← Повернутися до генератора</a>
            </div>
        );
    }

    const isFav = favorites.some(fav => fav.id === recipe.id);

    return (
        <section id="recipe-details">
            {/* <div id="recipe-datails-back-div">
                <a href="#/">
                    ← До генератора
                </a>
            </div> */}

            <article>
                <div>
                    <img id="details-img-recipe"
                        src={recipe.image} 
                        alt={recipe.name}
                    />
                    <img id="details-img-heart"
                        src={isFav ? 'assets/img/heart_icon_filled.png' : 'assets/img/heart_icon_unfilled.png'}
                        alt="Улюблене"
                        onClick={() => toggleFavorite(recipe)}
                    />
                </div>

                <h3>{recipe.name}</h3>
                <p className="meal-category">
                    {[recipe.area, recipe.type].filter(Boolean).join(' · ')}
                </p>

                <h4>
                    Як приготувати
                </h4>
                <p className="meal-instructions">{recipe.instructions}</p>
            </article>
        </section>
    );
}
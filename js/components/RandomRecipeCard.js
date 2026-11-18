
function RandomRecipeCard({recipe, onRegenerate, isLoading, isFavorite, onToggleFavorite}){
    return (
        <article className={recipe.isVegetarian ? 'vegetarian' : ''}>

            {/* Обгортка для фото і сердечка (щоб позиціонувати сердечко поверх фото через CSS) */}
            <div style={{ position: 'relative' }}>
                <img src={recipe.image} alt={`${recipe.name} фото`} />
                <img 
                    id="fav-btn-img"
                    src={isFavorite ? 'assets/img/heart_icon_filled.png' : 'assets/img/heart_icon_unfilled.png'} 
                    alt="Улюблене"
                    onClick={onToggleFavorite}
                />
            </div>

            <h3>{recipe.name}</h3>

            <p className="meal-category">
                {[recipe.area, recipe.type]
                .filter(Boolean)
                .join(' . ')}
            </p>

            {/* <p className="meal-time">
                {recipe.timeMinutes != null
                    ? `Час приготування: ${recipe.timeMinutes} хв`
                    : 'Час приготування не вказано в API'}
            </p> */}

            <h4>Як приготувати</h4>

            <p className="meal-instructions">
                {recipe.instructions}
            </p>

            <button
                type="button"
                id="main_btn"
                onClick={onRegenerate}
                disabled={isLoading}
            >
               Згенерувати рецепт 🎲
            </button>

        </article>
    );
}


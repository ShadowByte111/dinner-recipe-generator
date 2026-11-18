function HomePage({
    recipes,
    regenerate,
    isLoading,
    favorites,
    toggleFavorite,
    selectedArea,
    setSelectedArea,
    isVegOnly,
    setIsVegOnly,
    count,
    historyList
}) {
    return (
        <>
            <section id="generate_recipe">
                <div id="recipe-result">
                    {recipes.map(recipe => (
                        <RandomRecipeCard
                            key={recipe.id}
                            recipe={recipe}
                            onRegenerate={regenerate}
                            isLoading={isLoading}

                            // Перевіряємо, чи є поточний рецепт в масиві улюблених
                            isFavorite={favorites.some(fav => fav.id === recipe.id)}
                            onToggleFavorite={() => toggleFavorite(recipe)}
                        />
                    ))}

                </div>

                {/* <p id="recipe-status" className={statusClass} role="status" aria-live="polite">
                    {status}
                </p> */}

                {isLoading && <PanLoader />}

                <form id="recipe-filter-form" onSubmit={regenerate}>
                    {recipes.length === 0 && (
                        <button type="submit" id="main_btn" disabled={isLoading}>
                            Згенерувати рецепт 🎲
                        </button>
                    )}

                    <div id="form-part">
                        <div id="filter-row">
                            <label htmlFor="dishArea">
                                Кухня світу:
                            </label>

                            <select
                                name="dishArea"
                                id="dishArea"
                                value={selectedArea}
                                onChange={event =>
                                    setSelectedArea(event.target.value)
                                }
                            >
                                <option value="">Будь-яка (Випадкова)</option>
                                <option value="Italian">Італійська</option>
                                <option value="France">Французька</option>
                                <option value="Mexican">Мексиканська</option>
                                <option value="Chinese">Китайська</option>
                            </select>
                        </div>

                        <div id="checkbox-row">
                            <input
                                type="checkbox"
                                id="vegOnly"
                                name="vegOnly"
                                checked={isVegOnly}
                                onChange={event =>
                                    setIsVegOnly(event.target.checked)
                                }
                            />

                            <label htmlFor="vegOnly">
                                Тільки вегетаріанські страви
                            </label>
                        </div>

                    </div>
                </form>
            </section>

            {/* НОВА ЧАСТИНА: Кнопки перемикання вкладок */}
            {/* <div id="switch-fav-history-btns">
                <button 
                    id="history-btn"
                    className={activeTab === 'history' ? 'active' : ''}
                    onClick={() => setActiveTab('history')}
                >
                    Історія
                </button>
                <button 
                    id="favourite-btn"
                    className={activeTab === 'favorites' ? 'active' : ''}
                    onClick={() => setActiveTab('favorites')}
                >
                    Улюблені ({favorites.length})
                </button>
            </div> */}

            {/* Динамічна нижня секція */}
            
            <section id="recipes_history">
                <h2>Історія згенерованих рецептів</h2>
                <p>Згенеровано за сеанс: <span>{count}</span></p>

                {historyList.length === 0 ? (
                    <p style={{ textAlign: 'center' }}>Історія порожня. Згенеруйте перший рецепт!</p>
                ) : (
                    <div className="cards">
                        {historyList.map(item => (
                            <a key={item.id} href={`#/recipe/${item.id}`}>
                                <article>
                                    <img src={item.image} alt={`${item.name} фото`} />
                                    <h3>{item.name}</h3>
                                </article>
                            </a>
                        ))}
                    </div>
                )}

            </section>
        </>
    );
}
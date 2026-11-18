function FavouritesPage({ favorites, toggleFavorite }){
    return (
        <section id="recipes_favorites">
            <h2>Улюблені страви💕</h2>
            {favorites.length === 0 ? (
                <p style={{textAlign: 'center'}}>Ви ще не додали жодної страви в улюблені.</p>
            ) : (
                <div className="cards">
                    {favorites.map(fav => (
                        <article key={fav.id}>
                            <img src={fav.image} alt={`${fav.name} фото`} />
                            <h3>{fav.name}</h3>
                            
                            <div id="fav-two-btns">
                                {/* Кнопка швидкого видалення з улюблених */}
                                <button onClick={() => toggleFavorite(fav)}>❌</button>

                                <a href={`#/recipe/${fav.id}`}>  Повний рецепт 📖</a>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
                
            
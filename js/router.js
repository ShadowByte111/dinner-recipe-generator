
// Таблиця маршрутів застосунку: головна, улюблені та сторінка деталей рецепта за id
const routes = [
    { path: '/', view: 'home' },
    { path: '/favorites', view: 'favorites'},
    { path: '/recipe/:id', view: 'details' }
];

// Розбирає поточний шлях і повертає сторінку та параметри
function matchRoute(hashPath) {
    const cleanPath = (hashPath || '').replace(/^#/, '').trim() || '/';
    const pathParts = cleanPath.split('/').filter(Boolean);
    
    for (const route of routes){
        const routeParts = route.path.split('/').filter(Boolean);

        if (routeParts.length !== pathParts.length){
            continue;
        }

        const params = {};

        const isMatch = routeParts.every((part, i) => {
            if (part.startsWith(':')) {
                params[part.slice(1)] = pathParts[i];
                return true;
            }
            return part === pathParts[i];
        });

        if(isMatch){
            return { view: route.view, params };
        }
    }

    return { view: '404', params: {} };  // маршрут не знайдено — сторінка 404
}
import Hero from '../../components/public/Hero.jsx';
import Benefits from '../../components/public/Benefits.jsx';
import Categories from '../../components/public/Categories.jsx';
import FeaturedProducts from '../../components/public/FeaturedProducts.jsx';
import About from '../../components/public/About.jsx';
import Contact from '../../components/public/Contact.jsx';
import { useApi } from '../../hooks/useApi.js';
import { CATEGORIAS_DEMO, PRODUCTOS_DEMO } from '../../data/demo.js';

export default function Home() {
  const categorias = useApi('/catalogo/categorias', null, CATEGORIAS_DEMO);
  const destacados = useApi(
    '/catalogo/productos',
    { destacado: true, limit: 4 },
    PRODUCTOS_DEMO.filter((p) => p.destacado).slice(0, 4)
  );
  // Solo se pide 1 producto: interesa el total del catálogo que viene en meta.
  const todos = useApi('/catalogo/productos', { limit: 1 });

  return (
    <>
      <Hero totalProductos={todos.meta?.total ?? PRODUCTOS_DEMO.length} />
      <Benefits />
      <Categories categorias={categorias.data || []} />
      <FeaturedProducts productos={destacados.data || []} />
      <About />
      <Contact />
    </>
  );
}

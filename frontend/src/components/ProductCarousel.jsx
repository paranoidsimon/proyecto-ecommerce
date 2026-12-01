import { useCallback, useEffect, useRef, useState } from 'react';

export default function ProductCarousel({
  title,
  products,
  renderProduct,
}) {
  const carouselRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateControls = useCallback(() => {
    const carousel = carouselRef.current;
    if (!carousel)
      return;
    setCanScrollLeft(carousel.scrollLeft > 1);
    setCanScrollRight(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel)
      return undefined;
    carousel.scrollLeft = 0;
    updateControls();
    carousel.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    return () => {
      carousel.removeEventListener('scroll', updateControls);
      window.removeEventListener('resize', updateControls);
    };
  }, [products.length, updateControls]);

  function scrollProducts(direction) {
    const carousel = carouselRef.current;
    const card = carousel?.querySelector('.product-card');
    if (!carousel || !card)
      return;
    const grid = carousel.querySelector('.product-grid');
    const gap = Number.parseFloat(window.getComputedStyle(grid).columnGap) || 0;
    carousel.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: 'smooth',
    });
  }

  if (!products.length)
    return null;

  return <section className="home-product-section" aria-label={title}>
    <h2>{title}</h2>
    <div className="product-carousel">
      <button
        className="carousel-arrow"
        type="button"
        aria-label={`Mostrar productos anteriores de ${title}`}
        disabled={!canScrollLeft}
        onClick={() => scrollProducts(-1)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </button>
      <div className="product-carousel-viewport" ref={carouselRef}>
        <div className="product-grid">
          {products.map(renderProduct)}
        </div>
      </div>
      <button
        className="carousel-arrow"
        type="button"
        aria-label={`Mostrar más productos de ${title}`}
        disabled={!canScrollRight}
        onClick={() => scrollProducts(1)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
    </div>
  </section>;
}

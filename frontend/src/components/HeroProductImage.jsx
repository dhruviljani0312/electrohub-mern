import { Headphones } from 'lucide-react';
import ProductImage from './ProductImage';

const image =
  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&h=900&q=85';

export default function HeroProductImage() {
  return (
    <div className="relative h-[340px] w-full overflow-hidden rounded-3xl border border-white/15 bg-slate-950/55 shadow-2xl sm:h-[420px]">
      <ProductImage
        src={image}
        alt="Wireless over-ear headphones"
        fetchpriority="high"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-slate-900/75 px-3.5 py-2.5 backdrop-blur-md">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Featured Audio</p>
          <p className="font-display text-xs font-semibold text-white">Wireless headphones for everyday listening</p>
        </div>
        <Headphones size={18} className="shrink-0 text-blue-300" aria-hidden="true" />
      </div>
    </div>
  );
}

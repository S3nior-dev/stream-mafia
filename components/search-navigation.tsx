'use client';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {ArrowLeft, X} from 'lucide-react';

export function SearchNavigation() {
  const router=useRouter();
  function goBack() {
    if(window.history.length>1)router.back();
    else router.push('/');
  }
  return <div className="mb-6 flex items-center justify-between">
    <button type="button" onClick={goBack} className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white">
      <ArrowLeft size={19}/> Back
    </button>
    <Link href="/" aria-label="Close search and go home" className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:text-white">
      Close search <X size={19}/>
    </Link>
  </div>;
}

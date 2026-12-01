import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'ForeTrack | Plan your round. Track your game.',description:'Your personal home for golf courses, upcoming tee times, and every round you play.'};
export default function Layout({children}:{children:React.ReactNode}) {return <html lang="en"><body>{children}</body></html>}

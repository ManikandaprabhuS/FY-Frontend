import {Link} from 'react-router-dom';
import {legalLinks} from './content.mjs';
import './legal.css';
export default function LegalLinks(){return <nav aria-label="Legal policies" className="fy-legal-links">{legalLinks.map(({path,title})=><Link key={path} to={path}>{title}</Link>)}</nav>;}

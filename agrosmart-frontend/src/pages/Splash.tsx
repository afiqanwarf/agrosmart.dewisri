import { Link } from "react-router-dom";
import logo from "../assets/images/Logo Agrosmart.svg";

export default function Splash() {
  return (
    <Link to="/" className="splash">
      <img src={logo} alt="AgroSmart KWT Dewi Sri Patikraja" className="splash-logo" />
      <p>Pertanian Cerdas,<br />Masa Depan Cerah</p>
      <div className="splash-hills" />
    </Link>
  );
}

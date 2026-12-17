import { Dashboard } from "./dashboard";
import "../community.css";

export const metadata={title:"Owner dashboard",robots:{index:false,follow:false}};
export default function AdminPage(){
  return <div className="wrap community owner"><Dashboard/></div>;
}

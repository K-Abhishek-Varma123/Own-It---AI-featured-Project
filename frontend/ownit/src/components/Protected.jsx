import { useState } from "react";
import { useEffect } from "react";
import { useNavigate, Outlet, replace } from "react-router-dom";
import app from "../services/app"

function Protected()
{
    const [auth,setAuth] = useState(false);
    const [loding,setLoding] = useState(true);
    const navigate = useNavigate();
    useEffect(()=>{
        async function authMe()
        {
            try{
                const res = await app.get("/api/auth/me",{withCredentials:true});
                if(res.status != 200)
                {
                    navigate("/", replace);
                }
                setAuth(true);
            }
            catch(err)
            {
                console.log(err.message || "Failed to verify");
                navigate("/",replace);
            }
            finally
            {
                setLoding(false);
            }
        }
        authMe();
   },[]);

    if(loding) return <h1>Loding content...</h1>
    return auth ? <Outlet />: null;
}
export default Protected;
import { useState} from "react";
import{useNavigate ,Link} from "react-router-dom";
function LoginPage() {

    const [email, setEmail]=useState("");
    const[password,setPassword]=useState("");
    const[error,setError]=useState(null);
    const navigate=useNavigate();

    async function handleLogin(e){
        e.preventDefault();
        setError(null);
        try{
            const response =await fetch ("http://127.0.0.1:8000/login",{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({email,password}),
            }

            );
            const data=await response.json();
            if (data.error){
                setError(data.error);
                retrun;
            }
            localStorage.setItem("token",data.access_token);
            localStorage.setItem("role",data.role);
            navigate("/");
        }
        catch(err){
            setError("Something went wrong .Please try again,")
        }
    }
    return(
        <div className="upload-box"style={{maxWidth:"400px",margin:"70px auto"}}>
            <h2>LOGIN</h2>
            <form onSubmit={handleLogin}>
                <input 
                type="email"
                placeholder="Email" 
                value={email}
                onChange={(e)=> setEmail(e.target.value)}
                style={{display:"block",width:"100%",marginBottom:"10px",padding:"8px"}}              
                />
                <input 
                type="password" 
                 placeholder="Password"
                 value={password}
                 onChange={(e)=> setPassword(e.target.value)}
                 style={{ display: "block", width: "100%", marginBottom: "10px", padding: "8px" }}
                 />
                 <button type="submit"className="analyze-button">Login</button>
            </form>
            {error && <p style={{ color: "red" }}>{error}</p>}
      <p>Don't have an account? <Link to="/register">Register</Link></p>
        </div>
    );
}
export default LoginPage;
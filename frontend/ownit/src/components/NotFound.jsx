import "../css/notfound.css";

function NotFound()
{
    return(
        <div className="notfound-container">
            <div className="notfound-content">

                <h1 className="error-code">404</h1>

                <h2>Page Not Found</h2>

                <p>
                    Oops! The page you're looking for
                    doesn't exist or has been moved.
                </p>

                <a href="/" className="home-btn">
                    Back to Home
                </a>

            </div>
        </div>
    );
}

export default NotFound;
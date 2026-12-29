document.addEventListener("DOMContentLoaded", function () {

    // Create Back to Top Button
    const backToTop = document.createElement("button");

    backToTop.id = "backToTop";
    backToTop.innerHTML = "↑";

    backToTop.setAttribute("aria-label", "Back to top");

    document.body.appendChild(backToTop);


    // Button Styling
    const style = document.createElement("style");

    style.textContent = `
        #backToTop {
            position: fixed;
            bottom: 25px;
            right: 25px;

            width: 48px;
            height: 48px;

            border: none;
            border-radius: 50%;

            background: linear-gradient(135deg, #4648d4, #8455ef);

            color: white;
            font-size: 30px;
            font-weight: bold;

            cursor: pointer;

            display: flex;
            align-items: center;
            justify-content: center;

            box-shadow: 0 8px 25px rgba(70,72,212,0.35);

            z-index: 9999;

            opacity: 0;
            visibility: hidden;

            transform: translateY(15px);

            transition: all 0.3s ease;
        }

        #backToTop.show {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }

        #backToTop:hover {
            transform: translateY(-5px);
            box-shadow: 0 12px 30px rgba(70,72,212,0.5);
        }

        html {
            scroll-behavior: smooth;
        }
    `;

    document.head.appendChild(style);


    // Show Button When Scrolling
    window.addEventListener("scroll", function () {

        if (window.scrollY > 350) {
            backToTop.classList.add("show");
        } else {
            backToTop.classList.remove("show");
        }

    });


    // Scroll to Top on Click
    backToTop.addEventListener("click", function () {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

});
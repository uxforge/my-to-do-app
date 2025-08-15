     document.addEventListener('DOMContentLoaded', () => {
        const navRight = document.querySelector(".nav-right");
        const humbuger = document.getElementById("humbuger");
        const navLinks = document.querySelectorAll('.links a');

        humbuger.addEventListener("click", () => {
            navRight.classList.toggle("is-open");
        });

        // Close mobile menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navRight.classList.remove('is-open');
            });
        });

        // Also close if the contact button is clicked
        const contactBtn = document.querySelector('.contact1');
        contactBtn.addEventListener('click', () => {
            navRight.classList.remove('is-open');
            });
        });
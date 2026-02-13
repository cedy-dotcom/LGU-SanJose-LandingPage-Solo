function Footer() {
  return (
    <>
    <footer className="bg-gray-900 text-gray-300 pt-12 pb-6 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">

        {/* Quick Links */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">
            Quick Links
          </h3>
          <ul className="space-y-2">
            <li><a href="#home" className="hover:text-white transition">Home</a></li>
            <li><a href="#news" className="hover:text-white transition">News</a></li>
            <li><a href="#contact" className="hover:text-white transition">Contact</a></li>
            <li><a href="#about" className="hover:text-white transition">About</a></li>
          </ul>
        </div>

        {/* Help */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">
            Help
          </h3>
          <ul className="space-y-2">
            <li><a href="#" className="hover:text-white transition">FAQ</a></li>
            <li><a href="#" className="hover:text-white transition">Support</a></li>
            <li><a href="#" className="hover:text-white transition">Privacy</a></li>
            <li><a href="#" className="hover:text-white transition">Terms</a></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">
            Contact Info
          </h3>
          <ul className="space-y-2">
            <li><a href="https://maps.app.goo.gl/2Jatz4s1JhwNUKv5A" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"><i className="fa-solid fa-location-dot"></i> San Juan, San Jose, Camarines Sur</a></li>
            <li><a href="tel:(054)884-3526" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"><i className="fa-solid fa-phone"></i> (054) 884-3526</a></li>
            <li><a href="mailto:lgusanjose02@gmail.com" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"><i className="fa-solid fa-envelope"></i> lgusanjose02@gmail.com</a></li>
          </ul>
        </div>

        {/* Follow Us */}
        <div>
          <h3 className="text-white text-lg font-semibold mb-3">
            Follow Us
          </h3>
          <div className="flex space-x-4 text-xl">
            <a href="https://www.facebook.com/lgusanjosecamsur22"
                target="_blank"
                rel="noopener noreferrer" 
                className="hover:text-blue-500 transition">
                <i className="fab fa-facebook"></i>
            </a>
            <a href="http://www.youtube.com/@LGUSanJose" 
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-500 transition">
                <i className="fab fa-youtube"></i>
            </a>
          </div>
        </div>

      </div>

      {/* Bottom */}
      <div className="border-t border-gray-700 mt-10 pt-6 text-center text-sm text-gray-400">
       <p>&copy; {new Date().getFullYear()} LGU San Jose. All rights reserved.</p>
      </div>
    </footer>

    </>
  );
}

export default Footer;
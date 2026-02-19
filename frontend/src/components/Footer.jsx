function Footer() {
  return (
    <footer className="bg-blue-900 text-gray-300 pt-6 px-4 sm:px-6 md:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">

        {/* Contact Info */}
        <div>
          <h3 className="text-white text-base sm:text-lg font-semibold mb-2 sm:mb-3">
            Contact Info
          </h3>
          <ul className="space-y-2 text-sm sm:text-base">
            <li>
              <a
                href="https://maps.app.goo.gl/2Jatz4s1JhwNUKv5A"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition flex items-center gap-2"
              >
                <i className="fa-solid fa-location-dot"></i> San Juan, San Jose, Camarines Sur
              </a>
            </li>
            <li>
              <a
                href="tel:(054)884-3526"
                className="hover:text-white transition flex items-center gap-2"
              >
                <i className="fa-solid fa-phone"></i> (054) 884-3526
              </a>
            </li>
            <li>
              <a
                href="mailto:lgusanjose02@gmail.com"
                className="hover:text-white transition flex items-center gap-2"
              >
                <i className="fa-solid fa-envelope"></i> lgusanjose02@gmail.com
              </a>
            </li>
          </ul>
        </div>

        {/* Follow Us */}
        <div>
          <h3 className="text-white text-base sm:text-lg font-semibold mb-2 sm:mb-3">
            Follow Us
          </h3>
          <div className="flex flex-wrap gap-3 text-xl">
            <a
              href="https://www.facebook.com/lgusanjosecamsur22"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500 transition"
            >
              <i className="fab fa-facebook"></i>
            </a>
            <a
              href="http://www.youtube.com/@LGUSanJose"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-blue-500 transition"
            >
              <i className="fab fa-youtube"></i>
            </a>
          </div>
        </div>

      </div>

      {/* Bottom */}
      <div className="border-t border-gray-400 mt-3 sm:mt-5 p-4 text-center text-xs sm:text-sm text-gray-400">
        <p>&copy; {new Date().getFullYear()} LGU San Jose. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;

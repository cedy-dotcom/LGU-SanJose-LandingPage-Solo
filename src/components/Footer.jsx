function Footer() {
  return (
    <footer className="w-full bg-gray-900 text-white py-6 mt-12">
      <div className="container mx-auto text-center">
        <p>&copy; {new Date().getFullYear()} LGU San Jose. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default Footer;
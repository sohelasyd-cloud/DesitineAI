import React, { useState, useEffect } from "react";
import axios from "axios";
import { Input } from "@/components/ui/input"; // Assuming you have a similar Input component as the chatbot
import { Button } from "@/components/ui/button";
import { BsCurrencyExchange, BsMoonFill, BsSunFill, BsX } from "react-icons/bs";

const CurrencyConverter = ({ isOpen, onClose }) => {
  const [currencies, setCurrencies] = useState([]);
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("EUR");
  const [amount, setAmount] = useState(1);
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  // Fetch currencies on mount
  useEffect(() => {
    axios
      .get("https://open.er-api.com/v6/latest")
      .then((response) => {
        const currencyOptions = Object.keys(response.data.rates);
        setCurrencies(currencyOptions);
      })
      .catch((error) => {
        console.error("Error fetching currencies:", error);
      });
  }, []);

  // Handle currency conversion
  const convertCurrency = () => {
    setLoading(true);
    axios
      .get(`https://open.er-api.com/v6/latest/${fromCurrency}`)
      .then((response) => {
        const rate = response.data.rates[toCurrency];
        setConvertedAmount((amount * rate).toFixed(2));
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error converting currency:", error);
        setLoading(false);
      });
  };

  useEffect(() => {
    if (amount > 0) {
      convertCurrency(); // Trigger conversion when input values change
    }
  }, [fromCurrency, toCurrency, amount]);

  // Theme toggle function
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
    localStorage.setItem("theme", theme);
  };

  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [theme]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white dark:bg-gray-700 rounded-lg shadow-lg w-80 p-4 relative">
        {/* Header with Close and Theme Toggle */}
        <div className="flex justify-between items-center bg-[#111827] dark:bg-gray-800 p-4 text-white">
          <h2 className="text-lg">Currency Converter</h2>
          <div className="flex space-x-2">
            {/* Theme Toggle */}
            <button onClick={toggleTheme} className="p-1 rounded-full">
              {theme === "light" ? <BsMoonFill size={18} /> : <BsSunFill size={18} />}
            </button>
            {/* Close Modal */}
            <button
              onClick={onClose}
              className="p-1 rounded-full bg-red-500 hover:bg-red-600 transition-all"
            >
              <BsX size={24} />
            </button>
          </div>
        </div>

        {/* Currency Conversion Form */}
        <div className="p-4 space-y-4">
          {/* From Currency */}
          <div className="flex items-center space-x-2">
            <label className="text-gray-700 dark:text-gray-300">From:</label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>

          {/* To Currency */}
          <div className="flex items-center space-x-2">
            <label className="text-gray-700 dark:text-gray-300">To:</label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            >
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div className="flex items-center space-x-2">
            <label className="text-gray-700 dark:text-gray-300">Amount:</label>
            <Input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
            />
          </div>

          {/* Converted Amount */}
          <div className="text-gray-700 dark:text-gray-300">
            Converted Amount: {loading ? "Loading..." : `${convertedAmount} ${toCurrency}`}
          </div>
        </div>
      </div>
    </div>
  );
};

const CurrencyConverterPopup = () => {
  const [isModalOpen, setModalOpen] = useState(false);

  const openModal = () => setModalOpen(true);
  const closeModal = () => setModalOpen(false);

  return (
    <>
      {/* Floating Button to Open Currency Converter */}
      {!isModalOpen && (
        <div className="fixed bottom-28 right-10 z-50">
          <button
            onClick={openModal}
            className="p-4 bg-blue-500 rounded-full shadow-lg text-white hover:bg-blue-600 transition-all"
          >
            <BsCurrencyExchange size={24} />
          </button>
        </div>
      )}

      {/* Currency Converter Popup */}
      <CurrencyConverter isOpen={isModalOpen} onClose={closeModal} />
    </>
  );
};

export default CurrencyConverterPopup;

document.addEventListener('DOMContentLoaded', () => {
    
    const countryInput = document.getElementById('country-input');
    const searchBtn = document.getElementById('search-btn');
    const loadingSpinner = document.getElementById('loading-spinner');
    const countryInfo = document.getElementById('country-info');
    const borderingCountries = document.getElementById('bordering-countries');
    const errorMessage = document.getElementById('error-message');

    searchBtn.addEventListener('click', searchCountry);
    
    countryInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchCountry();
        }
    });

    async function searchCountry() {
        const countryName = countryInput.value.trim();
        
        if (!countryName) {
            showError('Please enter a country name');
            return;
        }

        hideAllSections();
        showLoading(true);

        try {
            const countryData = await fetchCountryData(countryName);
            
            displayCountryInfo(countryData);
            
            if (countryData.borders && countryData.borders.length > 0) {
                await displayBorderingCountries(countryData.borders);
            } else {
                showNoBordersMessage();
            }
            
        } catch (error) {
            showError(error.message);
        } finally {
            showLoading(false);
        }
    }

    async function fetchCountryData(countryName) {
        try {
            const response = await fetch(`https://restcountries.com/v3.1/name/${encodeURIComponent(countryName)}?fullText=true`);
            
            if (!response.ok) {
                if (response.status === 404) {
                    throw new Error('Country not found. Please check the spelling.');
                }
                throw new Error('Failed to fetch country data');
            }
            
            const data = await response.json();
            return data[0]; 
        } catch (error) {
            throw new Error(error.message);
        }
    }

    function displayCountryInfo(country) {        
        
        countryInfo.innerHTML = `
            <h2>${country.name.common}</h2>
            <p><strong>Capital:</strong> ${country.capital ? country.capital[0] : 'N/A'}</p>
            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
            <p><strong>Region:</strong> ${country.region}</p>
            <img src="${country.flags.png}" alt="Flag of ${country.name.common}">
        `;
        
        countryInfo.classList.remove('hidden');
    }

    async function displayBorderingCountries(borderCodes) {
        try {
            const borderPromises = borderCodes.map(code => 
                fetch(`https://restcountries.com/v3.1/alpha/${code}`)
                .then(res => res.json())
                .then(data => data[0])
            );
            
            const borderCountries = await Promise.all(borderPromises);
            
            let borderHTML = '<h3>bordering Contries</h3>';
            borderCountries.forEach(country => {
                borderHTML += `
                    <div class="border-country">
                        <img src="${country.flags.png}" alt="Flag of ${country.name.common}">
                        <p>${country.name.common}</p>
                    </div>
                `;
            });
            
            borderingCountries.innerHTML = borderHTML;
            borderingCountries.classList.remove('hidden');
            
        } catch (error) {
            console.error('Error fetching bordering countries:', error);
            showNoBordersMessage();
        }
    }

    function showNoBordersMessage() {
        borderingCountries.innerHTML = '<h3>No bordering countries</h3>';
        borderingCountries.classList.remove('hidden');
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function showLoading(show) {
        if (show) {
            loadingSpinner.classList.remove('hidden');
        } else {
            loadingSpinner.classList.add('hidden');
        }
    }

    function hideAllSections() {
        countryInfo.classList.add('hidden');
        borderingCountries.classList.add('hidden');
        errorMessage.classList.add('hidden');
    }
});
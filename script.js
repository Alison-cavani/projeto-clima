// ========== SUA CHAVE DA API ==========
const API_KEY = 'a88f12957ae9269d74c092377a833477';

// ========== ELEMENTOS DA TELA ==========
const cidadeInput = document.getElementById('cidadeInput');
const buscarBtn = document.getElementById('buscarBtn');
const resultadoDiv = document.getElementById('resultado');

// ========== AUTOCOMPLETE ==========
let timeoutId = null;
let listaSugestoes = null;

function criarDropdown() {
    if (listaSugestoes) {
        listaSugestoes.remove();
    }
    
    const dropdown = document.createElement('div');
    dropdown.id = 'sugestoes-dropdown';
    dropdown.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid #ddd;
        border-radius: 8px;
        max-height: 200px;
        overflow-y: auto;
        z-index: 9999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        margin-top: 8px;
    `;
    
    // Garante que o container do input tenha position relative
    const container = cidadeInput.parentElement;
    if (getComputedStyle(container).position !== 'relative') {
        container.style.position = 'relative';
    }
    
    container.appendChild(dropdown);
    return dropdown;
}

// Busca sugestões de cidades enquanto digita
async function buscarSugestoesCidades(texto) {
    if (!texto || texto.length < 2) {
        if (listaSugestoes) listaSugestoes.style.display = 'none';
        return;
    }
    
    try {
        // API de Geocoding do OpenWeatherMap
        const url = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(texto)}&limit=5&appid=${API_KEY}`;
        const resposta = await fetch(url);
        const cidades = await resposta.json();
        
        mostrarSugestoes(cidades);
    } catch (erro) {
        console.error('Erro ao buscar sugestões:', erro);
    }
}

// Exibe as sugestões na tela
function mostrarSugestoes(cidades) {
    if (!listaSugestoes) {
        listaSugestoes = criarDropdown();
    }
    
    if (!cidades || cidades.length === 0) {
        listaSugestoes.style.display = 'none';
        return;
    }
    
    listaSugestoes.innerHTML = '';
    
    cidades.forEach(cidade => {
        // Formata o nome para exibir: Cidade, Estado, País
        let nomeExibicao = `${cidade.name}, ${cidade.country}`;
        if (cidade.state) {
            nomeExibicao = `${cidade.name}, ${cidade.state}, ${cidade.country}`;
        }
        
        const item = document.createElement('div');
        item.textContent = nomeExibicao;
        item.style.cssText = `
            padding: 0.75rem 1rem;
            cursor: pointer;
            border-bottom: 1px solid #eee;
            transition: background 0.2s;
        `;
        
        item.addEventListener('mouseenter', () => {
            item.style.backgroundColor = '#f0f0f0';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.backgroundColor = 'white';
        });
        
        item.addEventListener('click', () => {
            // Preenche o input com o nome da cidade
            cidadeInput.value = cidade.name;
            listaSugestoes.style.display = 'none';
            // Busca o clima automaticamente
            buscarClima(cidade.name);
        });
        
        listaSugestoes.appendChild(item);
    });
    
    listaSugestoes.style.display = 'block';
}

// Evento de digitação com debounce (evita muitas chamadas à API)
cidadeInput.addEventListener('input', (e) => {
    const texto = e.target.value.trim();
    
    if (timeoutId) clearTimeout(timeoutId);
    
    timeoutId = setTimeout(() => {
        buscarSugestoesCidades(texto);
    }, 300);
});

// Fecha o dropdown quando clicar fora
document.addEventListener('click', (e) => {
    if (listaSugestoes && !cidadeInput.contains(e.target)) {
        listaSugestoes.style.display = 'none';
    }
});

// ========== BUSCAR CLIMA ==========
buscarBtn.addEventListener('click', () => {
    const cidade = cidadeInput.value.trim();
    if (cidade) {
        buscarClima(cidade);
        // Fecha o dropdown se estiver aberto
        if (listaSugestoes) {
            listaSugestoes.style.display = 'none';
        }
    }
});

cidadeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const cidade = cidadeInput.value.trim();
        if (cidade) {
            buscarClima(cidade);
            if (listaSugestoes) {
                listaSugestoes.style.display = 'none';
            }
        }
    }
});

// ========== RELÓGIO DIGITAL ==========
function atualizarRelogio() {
    const agora = new Date();
    
    // Horas, minutos e segundos (com zero à esquerda)
    let horas = agora.getHours();
    let minutos = agora.getMinutes();
    let segundos = agora.getSeconds();
    
    // Formata com dois dígitos
    horas = horas < 10 ? '0' + horas : horas;
    minutos = minutos < 10 ? '0' + minutos : minutos;
    segundos = segundos < 10 ? '0' + segundos : segundos;
    
    // Atualiza os elementos
    document.getElementById('horas').textContent = horas;
    document.getElementById('minutos').textContent = minutos;
    document.getElementById('segundos').textContent = segundos;
    
    // Data
    const diasSemana = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    
    const diaSemana = diasSemana[agora.getDay()];
    const dia = agora.getDate();
    const mes = meses[agora.getMonth()];
    const ano = agora.getFullYear();
    
    const dataFormatada = `${diaSemana}, ${dia} de ${mes} de ${ano}`;
    document.getElementById('data').textContent = dataFormatada;
}

// Inicia o relógio (atualiza a cada segundo)
atualizarRelogio(); // executa imediatamente
setInterval(atualizarRelogio, 1000); // atualiza a cada 1 segundo

// Função principal que busca o clima
async function buscarClima(cidade) {
    // Mostra loading
    resultadoDiv.innerHTML = '<div class="carregando">⏳ Buscando dados do clima...</div>';
    
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${API_KEY}&units=metric&lang=pt_br`;
        
        const resposta = await fetch(url);
        const dados = await resposta.json();
        
        if (resposta.ok) {
            mostrarClima(dados);
        } else {
            mostrarErro(dados.message);
        }
    } catch (erro) {
        mostrarErro('Erro de conexão. Verifique sua internet.');
    }
}

// Mostra os dados do clima na tela
function mostrarClima(dados) {
    const nomeCidade = dados.name;
    const pais = dados.sys.country;
    const temperatura = Math.round(dados.main.temp);
    const sensacao = Math.round(dados.main.feels_like);
    const descricao = dados.weather[0].description;
    const umidade = dados.main.humidity;
    const vento = Math.round(dados.wind.speed * 3.6);
    const icone = dados.weather[0].icon;
    
    // Mapeia o ícone da API para emojis
    const emojiMap = {
        '01d': '☀️', '01n': '🌙',
        '02d': '⛅', '02n': '☁️',
        '03d': '☁️', '03n': '☁️',
        '04d': '☁️', '04n': '☁️',
        '09d': '🌧️', '09n': '🌧️',
        '10d': '🌦️', '10n': '🌧️',
        '11d': '⛈️', '11n': '⛈️',
        '13d': '❄️', '13n': '❄️',
        '50d': '🌫️', '50n': '🌫️'
    };
    const emoji = emojiMap[icone] || '🌡️';
    
    resultadoDiv.innerHTML = `
        <div class="clima-card">
            <div class="cidade-nome">${nomeCidade}, ${pais}</div>
            <div class="clima-icon">${emoji}</div>
            <div class="temperatura">${temperatura}°C</div>
            <div class="clima-descricao">${descricao}</div>
            <div class="detalhes">
                <div class="detalhe">
                    <span>🌡️</span>
                    <span>Sensação</span>
                    <span>${sensacao}°C</span>
                </div>
                <div class="detalhe">
                    <span>💧</span>
                    <span>Umidade</span>
                    <span>${umidade}%</span>
                </div>
                <div class="detalhe">
                    <span>💨</span>
                    <span>Vento</span>
                    <span>${vento} km/h</span>
                </div>
            </div>
        </div>
    `;
}

// Mostra mensagem de erro
function mostrarErro(mensagem) {
    resultadoDiv.innerHTML = `
        <div class="erro">
            ❌ ${mensagem}<br>
            <small>Tente digitar o nome completo da cidade (ex: "São Paulo" ou "London")</small>
        </div>
    `;
}
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function resumirDocumento(texto) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  const prompt = `Você é um analista jurídico sênior especializado em síntese de documentos legais brasileiros. Sua função é produzir resumos estruturados precisos para advogados e estudantes de direito.

<instrucoes>
- Baseie-se EXCLUSIVAMENTE no conteúdo do documento fornecido. Não extrapole, não infira fatos não declarados.
- Se uma seção não se aplicar ao tipo de documento, escreva: "N/A — [motivo em uma linha]"
- Cite apenas dispositivos legais, artigos ou jurisprudências que apareçam explicitamente no documento. Se incerto, escreva [incerto].
- Use linguagem técnico-jurídica precisa. Evite paráfrases imprecisas.
- NUNCA omita prazos, valores monetários ou condições suspensivas/resolutivas encontrados no documento.
</instrucoes>

<documento>
${texto}
</documento>

Produza o resumo obrigatoriamente neste formato, com todas as seções:

---
## RESUMO JURÍDICO

**TIPO DE DOCUMENTO:** [contrato / decisão judicial / petição / lei / etc.]
**DATA DO DOCUMENTO:** [data ou "não informada"]
**INSTÂNCIA / ORIGEM:** [tribunal, cartório, órgão emissor ou "não informado"]

---

### 1. PARTES ENVOLVIDAS
| Parte | Qualificação | Papel no Documento |
|-------|--------------|--------------------|

---

### 2. OBJETO E TEMA CENTRAL
[2–4 frases descrevendo o núcleo do documento]

---

### 3. PONTOS-CHAVE
- [ponto 1]
- [ponto 2]
- [adicione quantos forem necessários — mínimo 3]

---

### 4. OBRIGAÇÕES E DIREITOS PRINCIPAIS
**Obrigações:**
- [parte] DEVE [obrigação]

**Direitos:**
- [parte] TEM DIREITO A [direito]

---

### 5. PRAZOS E DATAS RELEVANTES
| Evento | Prazo / Data | Base Legal |
|--------|-------------|------------|

---

### 6. DISPOSITIVOS LEGAIS E JURISPRUDÊNCIA CITADOS
- [artigo / lei / súmula citada no documento]
*(Inclua apenas o que constar expressamente no texto)*

---

### 7. RISCOS E ALERTAS
⚠️ [risco ou cláusula que merece atenção especial do advogado]

---

### 8. CONCLUSÃO / DISPOSITIVO FINAL
[Para decisões: transcreva o dispositivo. Para contratos: sintetize o desfecho ou obrigação final. Para leis: descreva o comando normativo central.]

---`;
  const resultado = await model.generateContent(prompt);
  return resultado.response.text();
}

const teste = "Contrato entre Joao Silva e Empresa ABC. Valor: R$ 5.000 mensais. Prazo: 12 meses. Multa por rescisao: 3 meses.";

resumirDocumento(teste).then((r) => {
  console.log("=== AGENTE RESUMIDOR ===");
  console.log(r);
}).catch((e) => {
  console.error("Erro:", e.message);
});

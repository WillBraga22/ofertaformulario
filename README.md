# Landing Page de Parcerias

Landing page simples para captar leads via QR Code, registrar a origem do parceiro e enviar tudo para uma planilha do Google Sheets usando Google Apps Script.

## Como usar

### 1. Subir no GitHub

Crie um repositório no GitHub e envie estes arquivos.

### 2. Importar na Vercel

Na Vercel, clique em **Add New Project**, selecione o repositório e faça o deploy.

### 3. Configurar variáveis de ambiente

Na Vercel, vá em:

**Project Settings > Environment Variables**

Crie estas variáveis:

```text
VITE_GOOGLE_SCRIPT_URL=https://script.google.com/macros/s/SEU_ID_AQUI/exec
VITE_WHATSAPP_NUMBER=5514998906868
```

Depois clique em **Redeploy**.

### 4. Criar links por origem

Use a mesma página para todos os parceiros, mudando apenas a origem no link.

Exemplos:

```text
https://seudominio.vercel.app/?origem=romu-pizzaria-bariri
https://seudominio.vercel.app/?origem=academia-alpha
https://seudominio.vercel.app/?origem=barbearia-centro
```

Cada QR Code deve apontar para um link diferente.

## Colunas esperadas na planilha

Crie uma aba chamada **Leads** com estes cabeçalhos:

```text
Data
Nome
WhatsApp
Cidade
Objetivo
Prazo
Valor Reservado
Origem
Status
Observações
```

## Google Apps Script

Use o script abaixo na planilha:

```javascript
const SHEET_NAME = "Leads";

function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);

    if (!sheet) {
      throw new Error("A aba 'Leads' não foi encontrada.");
    }

    const data = JSON.parse(e.postData.contents);

    const nome = data.nome || "";
    const whatsapp = data.whatsapp || "";
    const cidade = data.cidade || "";
    const objetivo = data.objetivo || "";
    const prazo = data.prazo || "";
    const valorReservado = data.valorReservado || "";
    const origem = data.origem || "Origem não identificada";

    sheet.appendRow([
      new Date(),
      nome,
      whatsapp,
      cidade,
      objetivo,
      prazo,
      valorReservado,
      origem,
      "Novo lead",
      ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        status: "success",
        message: "Lead registrado com sucesso."
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: "error",
        message: error.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput("API de leads ativa.")
    .setMimeType(ContentService.MimeType.TEXT);
}
```

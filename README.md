![cv-translator](./assets/cv-translator.png)
# cv-translator
`cv-translator` es un script que traduce tu cv de inglés a español y viceversa, generando en el proceso ambos archivos pdf listos para que los uses. El script funciona utilizando la plantilla impulsada por [Typst](https://typst.app/) e inspirada por [ats-friendly-resume](https://typst.app/universe/package/ats-friendly-resume) para generar los documentos y del modelo [NLLB-200](https://huggingface.co/facebook/nllb-200-3.3B) para realizar las traducciones. 

## Instalación
### 0. Clona el respositorio 
```shell
git clone https://github.com/pablo-rojas-dev/cv-translator
```

### 1. Instalar typst
```shell
winget install --id=Typst.Typst -e
```

### 2. Instalar dependencias
Dentro de `cv-translator` ejecuta:

```shell
npm install
```

## Configuración
### 1. Renombrar archivos
Para añadir tus datos debes renombrar los siguientes archivos: 

- `qr-example.png` --> `qr.png`
- `data-example.json` --> `data.json`
- `header-example.json` --> `header.json`

### 2. Ingresar datos
Dependiendo de si tu documento orignal esta en español o inglés deberas elegir el `data.json` en `es/` o `en/`. Una vez elegido, deberas modificar los valores de cada atributo presente en el json.

> [tip]
> Para previsualizar en VSCode el resultado debes ir a `main.typ` y con `cntrl+shift+p` seleccionar la opción `Typst Preview: Preview Opened File`.

## Ejecución
### Español a inglés
```shell
node scripts/translate-and-build.js --from es --to en --compile
```

### Inglés a español
```shell
node scripts/translate-and-build.js --from en --to es --compile
```

## Ejemplo de la plantilla
<img src="./assets/cv-example-1.png" alt="cv plantilla" width="300"/>
<img src="./assets/cv-example-2.png" alt="cv plantilla" width="300"/>

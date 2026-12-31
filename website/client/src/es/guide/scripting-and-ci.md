---
title: "Scripts y CI"
description: "Ejecuta Repomix desde scripts de shell, hooks de Git y trabajos de CI: stdout y stderr, código de salida, salida JSON con jq, versión fija, GitLab CI y límites de tokens."
---

# Scripts y CI

Este comando se ejecuta sin preguntar nada, muestra solo los errores y usa siempre la misma versión de Repomix:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Termina con el código 0 cuando el archivo se ha escrito y con 1 cuando algo falla, así que un script o un trabajo de CI puede detenerse ahí. En GitHub, usa la [página de GitHub Actions](/es/guide/github-actions).

En los demás ejemplos de esta página se escribe solo `repomix` para abreviar. En un script, usa la forma completa con `npx` o [instala una versión fija](#fijar-la-version).

## Qué sale por stdout y por stderr

| Comando | stdout | stderr | Archivo de salida |
|---------|--------|--------|-------------------|
| `repomix` | Progreso y resumen | Errores | Se escribe |
| `repomix --quiet` | Nada | Errores | Se escribe |
| `repomix --stdout` o `repomix -o -` | La salida empaquetada | Errores | No se escribe |

Con `--stdout` puedes pasar la salida directamente a otro comando, porque no se mezcla con líneas de registro:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Si el empaquetado falla, la salida empaquetada no se escribe en stdout y el mensaje va a stderr. Normalmente, el shell solo devuelve el código del último comando de una tubería, por lo que es fácil pasar por alto el fallo. En Bash, activa `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Cuando rediriges con `>`, escribe fuera del repositorio o usa un nombre que empiece por `repomix-output.`, que Repomix ignora por defecto. El shell crea el archivo antes de que Repomix arranque, así que con otro nombre puede acabar empaquetado como un archivo vacío.

Para elegir los archivos desde tu script, pasa sus rutas con [`--stdin`](/es/guide/usage#entrada-de-lista-de-archivos-stdin). Se puede combinar con `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

A la lista se añaden los archivos que coinciden con `include` en tu archivo de configuración.

## Código de salida

| Resultado | Código | Salida |
|-----------|--------|--------|
| Empaquetado | 0 | Se escribe |
| Error, por ejemplo porque falta un directorio, una opción no existe o el archivo de configuración está mal | 1 | No se escribe |
| Supera `--token-budget` | 1 | Se escribe en el archivo. Con `--stdout`, puede faltar el final |
| Ningún archivo coincide | 0 | Se escribe, sin ningún archivo |

El comando devuelve 1 tanto si falla el empaquetado como si se supera el límite. El mensaje de stderr permite distinguir ambos casos. Si necesitas la salida aunque supere el límite, escríbela en un archivo con `-o`.

Con `--stdin`, las rutas que no existen se omiten sin dar error. Una lista vacía sí es un error.

## Leer la salida JSON con jq

Un resultado sin archivos cuenta como éxito. Para detener el script cuando no se ha empaquetado nada, comprueba la salida JSON con [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` termina con el código 1 cuando el resultado es `false`. La comprobación lee un solo archivo, así que no definas `output.splitOutput` en el archivo de configuración.

Para pasar los archivos uno a uno a otro programa, conviértelos en un objeto JSON por línea:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

En [Formatos de salida](/es/guide/output#formato-json) encontrarás los campos del JSON y más comandos de `jq`.

## Fijar la versión

Una versión nueva puede cambiar la salida, así que indica la que has probado:

- **npx**: `npx --yes repomix@1.20.0`
- **Proyecto de Node.js**: `npm install --save-dev --save-exact repomix@1.20.0` y después `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, como se muestra en [Instalación](/es/guide/installation#instalacion-con-docker), pero sin `-it`, que necesita una terminal

## Evitar las solicitudes interactivas

En una terminal, `npx` [pregunta antes de descargar un paquete](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` omite la pregunta.

Al empaquetar un directorio, Repomix no pregunta nada, salvo en estos casos:

- `--init` siempre pregunta. Ejecútalo una vez en tu equipo y haz commit del archivo de configuración.
- `--skill-generate` pregunta dónde guardar la skill. [Indica `--skill-output`](/es/guide/agent-skills-generation#uso-no-interactivo). Si ese directorio ya existe, el comando falla a menos que añadas `--force`, que primero borra el directorio.
- `--remote-trust-config` puede pedirte que confirmes la configuración. Consulta [cuándo se omite la solicitud](/es/guide/security#cuando-se-omite-la-solicitud).
- Si quedan archivos de Repopack, el nombre anterior de Repomix, se te pregunta si quieres migrarlos. Hazlo una vez en una terminal.

## GitLab CI

Este trabajo empaqueta el repositorio y guarda el resultado como un artefacto que caduca al cabo de una semana. Añádelo a `.gitlab-ci.yml`:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

El comando no lleva `--quiet` para que el resumen quede en el registro del trabajo. Indica el formato y el archivo porque también se aplica el archivo de configuración del repositorio, que podría especificar otros valores.

Repomix deja fuera los archivos en los que la [verificación de seguridad](/es/guide/security) encuentra un secreto, pero revisa la salida antes de compartir el artefacto.

Por defecto, GitLab conserva los artefactos del último pipeline de cada rama incluso después de que caduquen. La página [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) de la documentación de GitLab explica esto y los demás ajustes.

## Fallar cuando la salida es demasiado grande

Con `--token-budget`, el comando falla cuando la salida tiene más tokens de los que permites. Para comprobar el tamaño sin guardar ningún archivo, descarta stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Funciona en cualquier trabajo de CI que use un shell de Unix. Como última línea de un hook `pre-push` de Git, detiene el push. Para esta comprobación, no definas `output.splitOutput` en el archivo de configuración, porque `--stdout` no se puede combinar con la salida dividida.

Para comprobar el tamaño en el trabajo de GitLab anterior, añade ahí la opción. Por defecto, GitLab solo sube los artefactos de los trabajos que terminan bien, así que añade también `when: always` si quieres ver la salida que resultó demasiado grande:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Los tokens se cuentan con `o200k_base`, salvo que [elijas otra codificación](/es/guide/command-line-options#opciones-de-conteo-de-tokens). Para reducir la salida, consulta las [preguntas frecuentes](/es/guide/faq#reducir-tokens).

## Recursos relacionados

- [Opciones de línea de comandos](/es/guide/command-line-options) - Todas las opciones en un solo lugar
- [Configuración](/es/guide/configuration) - Guarda las opciones en un archivo que comparten tu equipo y la CI
- [GitHub Actions](/es/guide/github-actions) - La acción de Repomix para GitHub

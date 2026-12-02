# Estado de ejecución de Castle Creative

El [índice maestro](../CASTLE-MASTER-INDEX.md) conserva los 281 códigos y su orden. Cada código sin entrada en este registro queda pendiente de verificación aquí. Las pruebas y los commits de otras ramas se registran con su alcance. Los estados del trabajo y del despliegue se verifican de forma independiente.

## A · Infraestructura

| Código | Estado | Implementación y archivos | Commit y pruebas | Dependencias, bloqueos y siguiente acción |
| --- | --- | --- | --- | --- |
| A06 | Validado en el entorno QA de Castle | Wrangler y glTF Transform opcionales retirados. Toolchain externa de Box en `/workspace/castle-toolchain` y reproducción en `_qa/infra/package{,-lock}.json`. | `bae5570` en `release/infra-20261202` documenta 0 hallazgos tras la retirada. Se confirmó el manifiesto de Box sin ambas herramientas. En Work, `npm audit --audit-level=moderate` en `_qa` devolvió 0 hallazgos para su lockfile independiente. | Auditar los lockfiles si cambian. Usar versiones corregidas si alguna herramienta opcional vuelve a ser necesaria. |
| A10 | Parcial. Recuperación QA validada | Reconstrucción mediante worktree aislado, lockfile y `_qa/infra/verify.cjs`. | `0ef26d2` en `release/infra-20261202` registra `npm ci`, tres motores, Sharp y Axe en la reconstrucción. | Restauración completa del SO pendiente. La máquina Box es compartida y el ensayo completo requiere un destino aislado. |
| A11 | Parcial. Coordinación Git operativa | `_qa/coordination/tasks.py` y `test.sh` simulan colisión, propiedad y liberación. | `0ad94ed` en `main`. El ciclo creó reservas remotas con identificador propio. La consulta actual de automatizaciones mostró `Castle · Desarrollo integral` habilitada y una hora registrada de última ejecución, con el resultado de esa ejecución sin verificar. | El 404 del intento anterior queda como antecedente. Verificar el resultado de una ejecución programada antes de contar con el gestor para trabajo desatendido. |
| A12 | Validado en Work | `_qa/coordination/resources.sh` comprueba RAM, disco y actividad de procesos, y reporta conteos. | `0ad94ed` en `main`. Preflight en Work con 9,15 GiB de RAM disponible, 7,4 GiB de disco y 0 procesos de navegador al inicio. | Repetir el preflight al cambiar de entorno o iniciar cargas pesadas. |

## B · Arquitectura

| Código | Estado | Implementación y archivos | Commit y pruebas | Dependencias, bloqueos y siguiente acción |
| --- | --- | --- | --- | --- |
| B01 | Integrado en producción | `_config.yml` excluye documentación interna y versiones históricas. `_qa/coordination/check-public.py --hosted` reproduce la comprobación de rutas con solicitudes GET sin seguir redirecciones. | Configuración en `2ffb94e`; [build publicado de `52b913d`](https://github.com/emmanuelhcastillo-blip/castle-photography-web/actions/runs/46908048514). GitHub Pages confirmó origen `main:/`, estado `built` y HTTPS. El dominio comercial devolvió 15 HTTP 200 para rutas y recursos públicos y 13 HTTP 404 para el conjunto de exclusiones comprobado. El portal de pruebas devolvió 200 y `X-Robots-Tag: noindex`. | Repetir `python3 _qa/coordination/check-public.py --hosted` tras cambios en publicación. Continuar B02. |

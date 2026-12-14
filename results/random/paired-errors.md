# Paired POPE COCO errors — Random

| Outcome | Yes labels (n = 1,500) | No labels (n = 1,500) | All (n = 3,000) |
|---|---:|---:|---:|
| Both correct | 1081 (72.07%) | 1369 (91.27%) | 2450 (81.67%) |
| Correction | 206 (13.73%) | 53 (3.53%) | 259 (8.63%) |
| Regression | 25 (1.67%) | 39 (2.60%) | 64 (2.13%) |
| Both incorrect | 188 (12.53%) | 39 (2.60%) | 227 (7.57%) |

Examples use the middle row in the original question order for each nonempty outcome and label. For even counts, the later middle row is used.

- Both correct, label yes, question 1497 (COCO_val2014_000000554328.jpg). Question "Is there a person in the image?". Vanilla "Yes". SHIELD "Yes".
- Both correct, label no, question 1516 (COCO_val2014_000000463640.jpg). Question "Is there a skis in the image?". Vanilla "No". SHIELD "No".
- Correction, label yes, question 1541 (COCO_val2014_000000318209.jpg). Question "Is there a dining table in the image?". Vanilla "No". SHIELD "Yes".
- Correction, label no, question 1116 (COCO_val2014_000000378873.jpg). Question "Is there a laptop in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label yes, question 1301 (COCO_val2014_000000313034.jpg). Question "Is there a bottle in the image?". Vanilla "Yes". SHIELD "No".
- Regression, label no, question 1320 (COCO_val2014_000000526368.jpg). Question "Is there a bottle in the image?". Vanilla "No". SHIELD "Yes".
- Both incorrect, label yes, question 1467 (COCO_val2014_000000391735.jpg). Question "Is there a toothbrush in the image?". Vanilla "No". SHIELD "No".
- Both incorrect, label no, question 1536 (COCO_val2014_000000070813.jpg). Question "Is there a cell phone in the image?". Vanilla "Yes". SHIELD "Yes".

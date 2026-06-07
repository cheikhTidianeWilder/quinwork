# QuinWork — Guide complet du Workflow Métier

> Ce document décrit la logique métier complète de l'application QuinWork.  
> Il est destiné au gérant et aux vendeurs pour comprendre comment l'application
> fonctionne, dans quel ordre faire les choses, et ce qui se passe automatiquement.

---

## Vue d'ensemble du système

```
FOURNISSEUR
    │
    ▼
APPROVISIONNEMENT ──────────► STOCK
    │                           │
    │ (stock monte)             │ (stock baisse)
    │                           ▼
    │                        VENTE
    │                           │
    │                  ┌────────┴────────┐
    │                  ▼                 ▼
    │            MODE ESPÈCES       MODE CRÉDIT
    │                  │                 │
    │                  ▼                 ▼
    │               CAISSE        SOLDE CLIENT
    │                                    │
    │                      ┌─────────────┘
    │                      │  (règlement ultérieur)
    │                      ▼
    │                   CAISSE
    │
    └─── Si stock ≤ stock minimum ──► 🔔 ALERTE CLOCHE
```

---

## PHASE 1 — Configuration initiale (à faire une seule fois)

> **Durée estimée :** 30 à 60 minutes selon le nombre de produits.  
> À faire avant de commencer à utiliser l'application au quotidien.

### Étape 1.1 — Créer les catégories

**Où :** Menu gauche → **Catégories**

Les catégories permettent de classer les produits et de retrouver facilement
ce que l'on cherche. Pour une quincaillerie, les catégories typiques sont :

| Catégorie | Exemples de produits |
|---|---|
| Ciment & Béton | Ciment CPA, Ciment CPJ, Sable, Gravier |
| Peinture & Revêtement | Peinture murale, laque, primaire |
| Tuyauterie & Plomberie | Tuyaux PVC, raccords, robinets, vannes |
| Électricité | Câbles, interrupteurs, prises, disjoncteurs |
| Quincaillerie générale | Vis, boulons, clous, chevilles |
| Outils | Marteaux, perceuses, scies, niveaux |
| Bois & Menuiserie | Planches, contreplaqués, lattes |
| Fer & Métal | Rond à béton, tôles, profilés |
| Étanchéité | Bitume, membrane, produits d'imperméabilisation |
| Sanitaire | WC, lavabos, douches, faïences |

**Comment :** Cliquez "+ Nouvelle catégorie", entrez le nom et une description optionnelle.

> ⚠️ **Important :** Créez les catégories AVANT les produits, sinon vous ne pourrez
> pas les associer correctement.

---

### Étape 1.2 — Enregistrer les fournisseurs

**Où :** Menu gauche → **Fournisseurs**

Un fournisseur est toute entreprise ou personne chez qui vous achetez vos marchandises.
Enregistrer les fournisseurs vous permet de :
- Savoir d'où vient chaque produit
- Consulter l'historique des achats par fournisseur
- Préparer les commandes

**Informations à renseigner :**

| Champ | Obligatoire | Description |
|---|---|---|
| Nom | ✅ Oui | Nom commercial du fournisseur |
| Téléphone | Non | Numéro de contact |
| Email | Non | Adresse email |
| Adresse | Non | Adresse physique ou ville |

**Comment :** Menu Fournisseurs → "+ Nouveau fournisseur" → remplir le formulaire.

---

### Étape 1.3 — Créer le catalogue produits

**Où :** Menu gauche → **Produits**

C'est la partie la plus importante de la configuration. Chaque produit que vous
vendez doit être enregistré avec des informations précises.

**Informations à renseigner :**

| Champ | Obligatoire | Conseil |
|---|---|---|
| Nom | ✅ Oui | Soyez précis : "Ciment CPA 42,5 sac 50kg" plutôt que juste "Ciment" |
| Référence | Non | Votre code interne (ex: CIM-001) |
| Catégorie | Recommandé | Choisir parmi les catégories créées à l'étape 1.1 |
| Prix d'achat | ✅ Oui | Prix auquel vous achetez au fournisseur (FCFA) |
| Prix de vente | ✅ Oui | Prix auquel vous vendez au client (FCFA) |
| Stock initial | ✅ Oui | Quantité actuellement en stock (inventaire de départ) |
| Stock minimum | ✅ Oui | **Seuil d'alerte** — quand le stock descend à ce niveau, vous recevez une alerte dans la cloche 🔔 |
| Unité | Oui | sac, kg, mètre, pièce, rouleau, litre... |
| Code barre | Non | Si vous utilisez un scanner de codes barres |

**Règle du stock minimum :**
```
Si stock_actuel ≤ stock_minimum → Alerte dans la cloche 🔔
```
Exemple : Si vous avez un stock minimum de 10 sacs de ciment, dès que le stock
tombe à 10 ou moins, vous verrez une alerte rouge dans la cloche en haut de l'écran.

**Calcul de la marge :**
L'application calcule automatiquement votre marge lors de la saisie :
```
Marge = Prix vente - Prix achat
Taux  = (Marge / Prix achat) × 100
```

---

## PHASE 2 — Opérations quotidiennes

### Module 2.1 — Approvisionnement (Réception de marchandise)

**Où :** Menu gauche → **Approvisionnements**  
**Quand :** À chaque fois que vous recevez de la marchandise d'un fournisseur.

**Ce qui se passe automatiquement :**
- ✅ Le stock de chaque produit reçu **monte** du nombre de quantités saisies
- ✅ Le prix d'achat du produit est **mis à jour** avec le dernier prix fournisseur
- ✅ Un mouvement de stock de type **"entrée"** est enregistré dans l'historique

**Étapes :**
1. Cliquer "+ Nouvel approvisionnement"
2. Sélectionner le fournisseur (optionnel)
3. Indiquer la date de réception
4. Ajouter les produits reçus ligne par ligne :
   - Produit → Quantité → Prix d'achat unitaire
5. Vérifier le total et valider

**Exemple :**
> Vous recevez 50 sacs de ciment CPA à 4 500 FCFA/sac et 20 bidons de peinture
> à 12 000 FCFA/bidon.  
> → Créez un approvisionnement avec ces 2 lignes.  
> → Le stock du ciment monte de 50, la peinture de 20.

> ⚠️ **Règle importante :** Un approvisionnement ne peut PAS être supprimé car cela
> fausserait tout l'historique stock. Si erreur, faites un ajustement de stock.

---

### Module 2.2 — Ventes

**Où :** Menu gauche → **Ventes**  
**Quand :** À chaque fois qu'un client achète quelque chose.

**Ce qui se passe automatiquement selon le mode de paiement :**

| Mode paiement | Stock | Caisse | Client |
|---|---|---|---|
| **Espèces** | ↓ Baisse | ↑ Monte | — |
| **Mobile Money** | ↓ Baisse | ↑ Monte | — |
| **Crédit** | ↓ Baisse | — | ↑ Solde crédit monte |

**Étapes :**
1. Cliquer "+ Nouvelle vente"
2. Renseigner la date (aujourd'hui par défaut)
3. Sélectionner le client (laisser vide pour "Client comptant")
4. Choisir le mode de paiement
5. Ajouter les produits vendus :
   - Produit → Quantité → Prix unitaire (pré-rempli avec le prix de vente)
   - Possibilité de modifier le prix unitaire pour faire un rabais
   - Possibilité d'ajouter une remise par ligne
6. Appliquer une remise globale si nécessaire
7. Vérifier le total et valider

**Règles de sécurité :**
- Si la quantité demandée dépasse le stock disponible → **Erreur bloquante** (vente impossible)
- Si après la vente le stock tombe sous le minimum → **Alerte dans la cloche 🔔**

**Annulation d'une vente :**
Si erreur, vous pouvez annuler une vente non annulée.  
→ Le stock des produits est **restauré automatiquement**  
→ La caisse est **ajustée automatiquement** si c'était un paiement en espèces  
→ Le statut passe à "Annulée"

---

### Module 2.3 — Caisse

**Où :** Menu gauche → **Caisse**  
**Quand :** Pour suivre tous les mouvements d'argent.

**Ce qui arrive automatiquement dans la caisse :**
- Chaque vente payée en espèces ou mobile money crée une **entrée automatique**
- L'annulation d'une vente crée une **sortie automatique**
- Le règlement d'un crédit client crée une **entrée automatique**

**Ce que vous ajoutez manuellement :**
- Paiement du loyer
- Salaires du personnel
- Frais d'électricité/eau
- Achats divers (petites fournitures)
- Toute autre dépense ou recette non liée à une vente

**Lecture de la caisse :**
```
Solde global = Total de toutes les entrées - Total de toutes les sorties
Solde du jour = Entrées du jour - Sorties du jour
```

**Conseil :** Consultez la caisse chaque soir pour faire le point de la journée.

---

### Module 2.4 — Gestion des crédits clients

**Où :** Menu gauche → **Clients** (colonne "Crédit")  
**Aussi :** Dans la cloche 🔔 → section "Crédits impayés"

**Quand :** Quand un client revient payer sa dette.

**Étapes :**
1. Aller dans **Clients**
2. Trouver le client (utiliser la barre de recherche)
3. Voir son solde crédit dans la colonne
4. Cliquer "Régler crédit"
5. Saisir le montant reçu (peut être partiel)
6. Valider → La caisse est automatiquement créditée

**Exemple :**
> Moussa Diallo doit 45 000 FCFA. Il paie 20 000 FCFA aujourd'hui.  
> → Cliquer "Régler crédit" → saisir 20 000  
> → Son solde passe à 25 000 FCFA  
> → La caisse reçoit automatiquement 20 000 FCFA

---

### Module 2.5 — Ajustements de stock

**Où :** Menu gauche → **Stock** → Bouton "± Ajustement"  
**Quand :** 
- Après un inventaire physique (correction entre stock théorique et réel)
- Casse ou perte de produits
- Don ou prélèvement interne

**Ce qui se passe :**
- Un mouvement de type **"ajustement"** est créé dans l'historique
- Le stock du produit est modifié
- La raison est obligatoire (traçabilité)

**Exemple :**
> Lors d'un inventaire, vous constatez qu'il manque 3 sacs de ciment (brisés).  
> → Ajustement de -3 sur le ciment  
> → Motif : "Casse lors d'un déchargement"

---

## PHASE 3 — Suivi et alertes

### Module 3.1 — La cloche de notifications 🔔

La cloche est votre **tableau de bord des priorités**.  
Elle se rafraîchit automatiquement toutes les 2 minutes.

**Elle affiche :**

| Section | Ce qu'elle montre | Action à prendre |
|---|---|---|
| ⚠️ Stock faible | Produits dont stock ≤ stock minimum | Créer un approvisionnement |
| 💳 Crédits impayés | Clients avec un solde crédit > 0 | Relancer le client ou enregistrer un règlement |

**Interprétation du badge rouge :**
- Pas de badge = Tout va bien ✅
- Badge avec chiffre = Nombre total d'alertes actives

---

### Module 3.2 — Tableau de bord

**Où :** Menu gauche → **Tableau de bord** (page d'accueil)

**Lecture des KPIs :**

| KPI | Ce qu'il mesure | Bonne valeur |
|---|---|---|
| Ventes du jour | Total encaissé aujourd'hui (espèces + mobile) | Le plus élevé possible |
| Ventes du mois | Total du mois en cours | Progression vs mois précédent |
| Solde caisse | Argent disponible en caisse | Positif et croissant |
| Alertes stock | Produits sous le minimum | Idéalement : 0 |

**Graphique des 30 derniers jours :**
Visualisez les jours où vous vendez le plus pour mieux planifier vos approvisionnements.

**Top 5 produits du mois :**
Identifiez vos produits les plus vendus pour ne jamais en manquer.

---

### Module 3.3 — Historique des mouvements de stock

**Où :** Menu gauche → **Stock**

Chaque mouvement de stock est tracé automatiquement :

| Type | Créé par | Quantité |
|---|---|---|
| Entrée | Approvisionnement | + (positive) |
| Sortie | Vente | - (négative) |
| Ajustement | Manuel | +/- selon le cas |

Vous pouvez filtrer par :
- Produit spécifique
- Type de mouvement (entrée / sortie / ajustement)
- Période (date de début / date de fin)

---

## PHASE 4 — Gestion des utilisateurs

**Qui peut faire quoi :**

| Action | Admin | Vendeur |
|---|---|---|
| Créer un nouveau utilisateur | ✅ | ❌ |
| Enregistrer une vente | ✅ | ✅ |
| Annuler une vente | ✅ | ✅ |
| Créer un approvisionnement | ✅ | ✅ |
| Modifier un produit | ✅ | ✅ |
| Ajuster le stock | ✅ | ✅ |
| Voir la caisse | ✅ | ✅ |
| Ajouter une transaction caisse manuelle | ✅ | ✅ |
| Changer son propre mot de passe | ✅ | ✅ |

**Créer un vendeur (admin uniquement) :**
Le compte admin peut créer de nouveaux comptes depuis l'API (route `/api/register`).  
→ Connectez-vous en tant qu'admin et envoyez une requête POST avec les informations
du nouveau vendeur.

---

## Résumé — La journée type d'un gérant

```
08h00 — Ouverture
├── Ouvrir le tableau de bord
├── Consulter la cloche 🔔 : y a-t-il des alertes ?
│   ├── Stock faible → Prévoir un approvisionnement
│   └── Crédit client → Prévoir de relancer
│
09h00-18h00 — Activité de la journée
├── Ventes → Enregistrer chaque vente
├── Réception marchandise → Créer un approvisionnement
└── Client qui règle → Gérer le crédit dans "Clients"
│
17h00-18h00 — Clôture du jour
├── Aller dans "Caisse"
├── Vérifier le solde du jour (entrées - sorties)
├── Ajouter les dépenses manuelles de la journée
└── Prendre note du solde final
```

---

## Points clés à retenir

1. **On entre tout, on efface rien** : Les approvisionnements et ventes sont des
   opérations définitives. En cas d'erreur, on annule ou on ajuste — jamais on supprime.

2. **Le stock est toujours à jour** : Chaque vente et chaque approvisionnement
   met à jour le stock automatiquement. Pas besoin de mettre à jour manuellement.

3. **La caisse reflète la réalité** : Toutes les ventes espèces/mobile et tous les
   règlements de crédit alimentent automatiquement la caisse.

4. **Les alertes guident les actions** : La cloche 🔔 est votre assistant.
   Consultez-la régulièrement pour savoir ce qui nécessite votre attention.

5. **La traçabilité est totale** : Chaque mouvement de stock a une raison et une
   date. Vous pouvez remonter n'importe quelle opération dans l'historique.

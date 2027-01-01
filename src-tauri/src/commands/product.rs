//! Product Tauri commands.
//!
//! Thin presentation layer: parse input, call the application use case, map the
//! result. Matches the IPC contract in `src/lib/ipc/product.ts`:
//!   list_products        -> Product[]
//!   get_product { id }   -> Product | null
//!   create_product input -> Product
//!   update_product input -> Product
//!   delete_product { id } -> void
//!
//! All payloads use snake_case matching the frontend `CreateProductInput`/
//! `UpdateProductInput`.

use tauri::State;

use crate::application::product::{
    create_product as create_product_use_case, delete_product as delete_product_use_case,
    get_product as get_product_use_case, list_products as list_products_use_case,
    update_product as update_product_use_case,
};
use crate::domain::product::{CreateProductInput, Product, UpdateProductInput};
use crate::error::AppError;
use crate::infrastructure::product_repo::SqliteProductRepo;
use crate::AppState;

#[tauri::command]
pub async fn list_products(state: State<'_, AppState>) -> Result<Vec<Product>, AppError> {
    let repo = SqliteProductRepo::new(state.pool.clone());
    list_products_use_case(&repo).await
}

#[tauri::command]
pub async fn get_product(
    state: State<'_, AppState>,
    id: String,
) -> Result<Option<Product>, AppError> {
    let repo = SqliteProductRepo::new(state.pool.clone());
    get_product_use_case(&repo, &id).await
}

#[tauri::command]
pub async fn create_product(
    state: State<'_, AppState>,
    input: CreateProductInput,
) -> Result<Product, AppError> {
    let repo = SqliteProductRepo::new(state.pool.clone());
    create_product_use_case(&repo, input).await
}

#[tauri::command]
pub async fn update_product(
    state: State<'_, AppState>,
    input: UpdateProductInput,
) -> Result<Product, AppError> {
    let repo = SqliteProductRepo::new(state.pool.clone());
    update_product_use_case(&repo, input).await
}

#[tauri::command]
pub async fn delete_product(state: State<'_, AppState>, id: String) -> Result<(), AppError> {
    let repo = SqliteProductRepo::new(state.pool.clone());
    delete_product_use_case(&repo, &id).await
}

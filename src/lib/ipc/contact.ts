import { invoke } from './invoke';
import type { Contact, CreateContactInput, UpdateContactInput } from '@/types';

/**
 * Contact Tauri command wrappers.
 *
 * Contract (backend: commands/contact.rs + domain/contact.rs):
 *   list_contacts            -> Contact[]
 *   get_contact { id }       -> Contact | null
 *   create_contact input     -> Contact
 *   update_contact input     -> Contact
 *   delete_contact { id }     -> void
 *
 * All calls go through Tauri `invoke` — no localStorage. Contacts are stored
 * in SQLite (migration 014).
 */
export async function listContacts(): Promise<Contact[]> {
  return invoke<Contact[]>('list_contacts');
}

export async function getContact(id: string): Promise<Contact | null> {
  return invoke<Contact | null>('get_contact', { id });
}

export async function createContact(input: CreateContactInput): Promise<Contact> {
  return invoke<Contact>('create_contact', input as unknown as Record<string, unknown>);
}

export async function updateContact(input: UpdateContactInput): Promise<Contact> {
  return invoke<Contact>('update_contact', input as unknown as Record<string, unknown>);
}

export async function deleteContact(id: string): Promise<void> {
  return invoke<void>('delete_contact', { id });
}
